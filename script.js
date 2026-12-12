const searchInput = document.getElementById('toolSearch');
const cards = [...document.querySelectorAll('.tool-card')];
const empty = document.getElementById('emptyState');

searchInput.addEventListener('input', () => {
    const q = searchInput.value.toLowerCase().trim();
    let shown = 0;

    cards.forEach(c => {
        const match = (
            c.dataset.name + ' ' + c.dataset.category
        ).toLowerCase().includes(q);

        c.style.display = match ? 'flex' : 'none';
        if (match) shown++;
    });

    empty.hidden = shown !== 0;
});

document.querySelectorAll('.category-card').forEach(a => {
    a.addEventListener('click', () => {
        searchInput.value = a.dataset.filter;
        searchInput.dispatchEvent(new Event('input'));
    });
});

document.getElementById('year').textContent =
    new Date().getFullYear();

document.getElementById('themeToggle').addEventListener('click', () => {
    document.body.classList.toggle('light');
});

const modal = document.getElementById('toolModal');
const body = document.getElementById('modalBody');
const title = document.getElementById('modalTitle');

function showTool(name, html) {
    title.textContent = name;
    body.innerHTML = html;
    modal.hidden = false;
}

document.getElementById('modalClose').onclick = () => {
    modal.hidden = true;
};

modal.addEventListener('click', e => {
    if (e.target === modal) modal.hidden = true;
});

document.addEventListener('keydown', e => {
    if (e.key === 'Escape') modal.hidden = true;
});

document.querySelectorAll('[data-tool]').forEach(btn => {
    btn.addEventListener('click', () => {

        const tool = btn.dataset.tool;

        // WORD COUNTER
        if (tool === 'words') {
            showTool('Word Counter', `
                <label class="field-label">Enter your text</label>
                <textarea id="inputText"></textarea>
                <div class="result" id="wordResult">
                    Words: 0 | Characters: 0
                </div>
            `);

            document.getElementById('inputText').addEventListener('input', e => {
                const v = e.target.value;
                const words = v.trim() ? v.trim().split(/\s+/).length : 0;

                document.getElementById('wordResult').textContent =
                    `Words: ${words} | Characters: ${v.length} | Without spaces: ${v.replace(/\s/g, '').length}`;
            });
        }

        // TEXT CASE CONVERTER
        if (tool === 'case') {
            showTool('Text Case Converter', `
                <textarea id="caseText" placeholder="Enter text"></textarea>
                <button class="action-btn" onclick="document.getElementById('caseText').value=document.getElementById('caseText').value.toUpperCase()">UPPERCASE</button>
                <button class="action-btn" onclick="document.getElementById('caseText').value=document.getElementById('caseText').value.toLowerCase()">lowercase</button>
            `);
        }

        // PASSWORD GENERATOR
        if (tool === 'password') {
            showTool('Password Generator', `
                <label class="field-label">Password Length</label>
                <input id="passLen" type="number" min="8" max="64" value="16">
                <button class="action-btn" id="makePass">Generate Password</button>
                <div class="result" id="passResult"></div>
            `);

            document.getElementById('makePass').onclick = () => {
                const n = Math.max(8, Math.min(64,
                    Number(document.getElementById('passLen').value) || 16
                ));

                const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*';
                let password = '';
                const bytes = new Uint32Array(n);

                crypto.getRandomValues(bytes);

                for (const x of bytes) {
                    password += chars[x % chars.length];
                }

                document.getElementById('passResult').textContent = password;
            };
        }

        // YOUTUBE TITLE AND HASHTAG GENERATOR
        if (tool === 'title' || tool === 'hashtags') {
            showTool(
                tool === 'title' ? 'YouTube Title Generator' : 'Hashtag Generator',
                `
                <label class="field-label">Enter your video topic</label>
                <input id="topicInput" placeholder="Enter topic">
                <button class="action-btn" id="generateText">Generate</button>
                <div class="result" id="textResult"></div>
                `
            );

            document.getElementById('generateText').onclick = () => {
                const t = document.getElementById('topicInput').value.trim();

                if (!t) {
                    document.getElementById('textResult').textContent =
                        'Please enter a topic first.';
                    return;
                }

                let result;

                if (tool === 'title') {
                    result = [
                        `${t} | Complete Guide for Beginners`,
                        `I Tried ${t} — Here's What Happened`,
                        `Top Tips for ${t} You Should Know`,
                        `The Ultimate ${t} Guide`
                    ].join('\n');
                } else {
                    result = t.split(/\s+/)
                        .map(x => '#' + x.replace(/[^\p{L}\p{N}]/gu, ''))
                        .concat(['#YouTube', '#Shorts', '#ContentCreator'])
                        .join(' ');
                }

                document.getElementById('textResult').textContent = result;
            };
        }

        // QR CODE GENERATOR
        if (tool === 'qr') {
            showTool('QR Code Generator', `
                <label class="field-label">Enter URL or Text</label>
                <input id="qrText" placeholder="https://example.com">
                <button class="action-btn" id="makeQr">Create QR Code</button>
                <div id="qrResult" class="result"></div>
            `);

            document.getElementById('makeQr').onclick = () => {
                const v = document.getElementById('qrText').value.trim();
                const result = document.getElementById('qrResult');

                if (!v) {
                    result.textContent = 'Please enter text or a link.';
                    return;
                }

                const img = document.createElement('img');
                img.alt = 'Generated QR Code';
                img.width = 180;
                img.height = 180;
                img.src = 'https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=' + encodeURIComponent(v);

                result.replaceChildren(img);
            };
        }

        // IMAGE RESIZER
        if (tool === 'image') {
            showTool('Image Resizer', `
                <label class="field-label">Choose Image</label>
                <input id="imageFile" type="file" accept="image/*">

                <label class="field-label">Width in pixels</label>
                <input id="imageWidth" type="number" value="1280">

                <button class="action-btn" id="resizeImage">Resize Image</button>
                <div id="imageResult" class="result"></div>
            `);

            document.getElementById('resizeImage').onclick = () => {
                const file = document.getElementById('imageFile').files[0];
                const width = Number(document.getElementById('imageWidth').value);

                if (!file || !width || width < 1) {
                    document.getElementById('imageResult').textContent =
                        'Choose an image and enter a valid width.';
                    return;
                }

                const img = new Image();
                const url = URL.createObjectURL(file);

                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    const height = Math.round(img.height * width / img.width);

                    canvas.width = width;
                    canvas.height = height;

                    canvas.getContext('2d').drawImage(img, 0, 0, width, height);

                    canvas.toBlob(blob => {
                        if (!blob) return;

                        const output = URL.createObjectURL(blob);
                        const link = document.createElement('a');

                        link.href = output;
                        link.download = 'resized-image.png';
                        link.textContent = 'Download Resized Image';

                        document.getElementById('imageResult').textContent =
                            `Done: ${width} × ${height} `;

                        document.getElementById('imageResult').appendChild(link);

                        URL.revokeObjectURL(url);
                    }, 'image/png');
                };

                img.onerror = () => {
                    document.getElementById('imageResult').textContent =
                        'Unable to load this image.';
                    URL.revokeObjectURL(url);
                };

                img.src = url;
            };
        }

        // YOUTUBE THUMBNAIL SIZE GUIDE
        if (tool === 'thumbnail') {
            showTool('YouTube Thumbnail Size', `
                <div class="result">
                    Recommended size: 1280 × 720 pixels<br>
                    Aspect Ratio: 16:9<br>
                    Supported formats: JPG, PNG and GIF.
                </div>
            `);
        }

    });
});
