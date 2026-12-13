// =====================================
// SMARTTOOLSHUB MAIN SCRIPT
// =====================================


// SEARCH SYSTEM

const searchInput = document.getElementById('toolSearch');

const cards = [
    ...document.querySelectorAll('.tool-card')
];

const empty = document.getElementById('emptyState');


searchInput.addEventListener('input', () => {

    const q = searchInput.value.toLowerCase().trim();

    let shown = 0;

    cards.forEach(card => {

        const name = card.dataset.name || '';
        const category = card.dataset.category || '';

        const match = (
            name + ' ' + category
        ).toLowerCase().includes(q);

        card.style.display = match ? 'flex' : 'none';

        if (match) shown++;

    });

    empty.hidden = shown !== 0;

});


// CATEGORY FILTER

document.querySelectorAll('.category-card').forEach(link => {

    link.addEventListener('click', () => {

        searchInput.value = link.dataset.filter;

        searchInput.dispatchEvent(
            new Event('input')
        );

    });

});


// YEAR

document.getElementById('year').textContent =
    new Date().getFullYear();


// THEME

document.getElementById('themeToggle').addEventListener('click', () => {

    document.body.classList.toggle('light');

});


// MODAL

const modal = document.getElementById('toolModal');

const body = document.getElementById('modalBody');

const title = document.getElementById('modalTitle');


function showTool(name, html) {

    title.textContent = name;

    body.innerHTML = html;

    modal.hidden = false;

}


// CLOSE MODAL

document.getElementById('modalClose').onclick = () => {

    modal.hidden = true;

};


modal.addEventListener('click', event => {

    if (event.target === modal) {

        modal.hidden = true;

    }

});


document.addEventListener('keydown', event => {

    if (event.key === 'Escape') {

        modal.hidden = true;

    }

});


// =====================================
// ALL TOOLS
// =====================================

document.querySelectorAll('[data-tool]').forEach(btn => {

    btn.addEventListener('click', () => {

        const tool = btn.dataset.tool;


        // =====================================
        // YOUTUBE THUMBNAIL MAKER
        // =====================================

        if (tool === 'thumbmaker') {

            showTool('YouTube Thumbnail Maker', `

                <label class="field-label">
                    Upload Your Image
                </label>

                <input
                    type="file"
                    id="thumbImage"
                    accept="image/*"
                >


                <label class="field-label">
                    Thumbnail Text
                </label>

                <textarea
                    id="thumbText"
                    placeholder="Write your thumbnail title"
                >Amazing Video!</textarea>


                <label class="field-label">
                    Background Color
                </label>

                <input
                    type="color"
                    id="thumbBg"
                    value="#172554"
                >


                <label class="field-label">
                    Text Color
                </label>

                <input
                    type="color"
                    id="thumbColor"
                    value="#ffffff"
                >


                <label class="field-label">
                    Text Size
                </label>

                <input
                    type="range"
                    id="thumbSize"
                    min="30"
                    max="110"
                    value="65"
                >


                <canvas
                    id="thumbCanvas"
                    class="thumbnail-canvas"
                    width="1280"
                    height="720"
                ></canvas>


                <button
                    class="action-btn"
                    id="downloadThumb"
                >
                    Download Thumbnail PNG
                </button>

            `);


            const canvas = document.getElementById('thumbCanvas');

            const ctx = canvas.getContext('2d');

            const imageInput = document.getElementById('thumbImage');

            const textInput = document.getElementById('thumbText');

            const bgInput = document.getElementById('thumbBg');

            const colorInput = document.getElementById('thumbColor');

            const sizeInput = document.getElementById('thumbSize');


            let uploadedImage = null;


            // DRAW THUMBNAIL

            function drawThumbnail() {

                const w = canvas.width;

                const h = canvas.height;


                ctx.clearRect(0, 0, w, h);


                // Background

                ctx.fillStyle = bgInput.value;

                ctx.fillRect(0, 0, w, h);


                // Uploaded Image

                if (uploadedImage) {

                    const scale = Math.max(

                        w / uploadedImage.width,

                        h / uploadedImage.height

                    );


                    const sw = uploadedImage.width * scale;

                    const sh = uploadedImage.height * scale;


                    ctx.drawImage(

                        uploadedImage,

                        (w - sw) / 2,

                        (h - sh) / 2,

                        sw,

                        sh

                    );


                    // Dark Overlay

                    ctx.fillStyle = 'rgba(0,0,0,0.35)';

                    ctx.fillRect(0, 0, w, h);

                }


                // Text

                const text = textInput.value.trim();

                if (!text) return;


                const fontSize = Number(sizeInput.value);


                ctx.font = `bold ${fontSize}px Arial`;

                ctx.textAlign = 'center';

                ctx.textBaseline = 'middle';

                ctx.fillStyle = colorInput.value;

                ctx.strokeStyle = '#000000';

                ctx.lineWidth = 5;

                ctx.lineJoin = 'round';


                // Text Wrapping

                const words = text.split(/\s+/);

                const lines = [];

                let line = '';


                words.forEach(word => {

                    const test = line
                        ? line + ' ' + word
                        : word;


                    if (
                        ctx.measureText(test).width > 1100 &&
                        line
                    ) {

                        lines.push(line);

                        line = word;

                    } else {

                        line = test;

                    }

                });


                if (line) {

                    lines.push(line);

                }


                const lineHeight = fontSize * 1.25;

                const startY =
                    h / 2 -
                    ((lines.length - 1) * lineHeight) / 2;


                lines.forEach((item, index) => {

                    const y = startY + index * lineHeight;

                    ctx.strokeText(item, w / 2, y, 1100);

                    ctx.fillText(item, w / 2, y, 1100);

                });

            }


            // IMAGE UPLOAD

            imageInput.addEventListener('change', () => {

                const file = imageInput.files[0];


                if (!file) {

                    uploadedImage = null;

                    drawThumbnail();

                    return;

                }


                if (!file.type.startsWith('image/')) {

                    alert('Please select a valid image.');

                    imageInput.value = '';

                    return;

                }


                const reader = new FileReader();


                reader.onload = () => {

                    const img = new Image();


                    img.onload = () => {

                        uploadedImage = img;

                        drawThumbnail();

                    };


                    img.onerror = () => {

                        alert('Unable to load this image.');

                    };


                    img.src = reader.result;

                };


                reader.readAsDataURL(file);

            });


            // LIVE PREVIEW

            [

                textInput,

                bgInput,

                colorInput,

                sizeInput

            ].forEach(input => {

                input.addEventListener('input', drawThumbnail);

            });


            // DOWNLOAD PNG

            document.getElementById('downloadThumb')
                .addEventListener('click', () => {


                    canvas.toBlob(blob => {

                        if (!blob) {

                            alert('Unable to create image. Please try again.');

                            return;

                        }


                        const url = URL.createObjectURL(blob);

                        const link = document.createElement('a');


                        link.href = url;

                        link.download =
                            'SmartToolsHub-YouTube-Thumbnail.png';


                        document.body.appendChild(link);

                        link.click();

                        link.remove();


                        setTimeout(() => {

                            URL.revokeObjectURL(url);

                        }, 1000);


                    }, 'image/png');

                });


            drawThumbnail();

        }



        // =====================================
        // WORD COUNTER
        // =====================================

        if (tool === 'words') {

            showTool('Word Counter', `

                <label class="field-label">
                    Enter your text
                </label>

                <textarea id="inputText"></textarea>

                <div class="result" id="wordResult">
                    Words: 0 | Characters: 0
                </div>

            `);


            document.getElementById('inputText')
                .addEventListener('input', event => {

                    const v = event.target.value;

                    const words = v.trim()
                        ? v.trim().split(/\s+/).length
                        : 0;


                    document.getElementById('wordResult').textContent =

                        `Words: ${words} | Characters: ${v.length} | Without spaces: ${v.replace(/\s/g, '').length}`;

                });

        }



        // =====================================
        // TEXT CASE CONVERTER
        // =====================================

        if (tool === 'case') {

            showTool('Text Case Converter', `

                <textarea
                    id="caseText"
                    placeholder="Enter text"
                ></textarea>


                <button class="action-btn" id="upperCase">
                    UPPERCASE
                </button>


                <button class="action-btn" id="lowerCase">
                    lowercase
                </button>

            `);


            const caseText = document.getElementById('caseText');


            document.getElementById('upperCase').onclick = () => {

                caseText.value = caseText.value.toUpperCase();

            };


            document.getElementById('lowerCase').onclick = () => {

                caseText.value = caseText.value.toLowerCase();

            };

        }



        // =====================================
        // PASSWORD GENERATOR
        // =====================================

        if (tool === 'password') {

            showTool('Password Generator', `

                <label class="field-label">
                    Password Length
                </label>

                <input
                    id="passLen"
                    type="number"
                    min="8"
                    max="64"
                    value="16"
                >


                <button
                    class="action-btn"
                    id="makePass"
                >
                    Generate Password
                </button>


                <div class="result" id="passResult"></div>

            `);


            document.getElementById('makePass').onclick = () => {

                const n = Math.max(

                    8,

                    Math.min(

                        64,

                        Number(document.getElementById('passLen').value) || 16

                    )

                );


                const chars =
                    'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*';


                let password = '';

                const bytes = new Uint32Array(n);


                crypto.getRandomValues(bytes);


                for (const x of bytes) {

                    password += chars[x % chars.length];

                }


                document.getElementById('passResult').textContent =
                    password;

            };

        }



        // =====================================
        // YOUTUBE TITLE AND HASHTAG GENERATOR
        // =====================================

        if (tool === 'title' || tool === 'hashtags') {

            showTool(

                tool === 'title'
                    ? 'YouTube Title Generator'
                    : 'Hashtag Generator',

                `

                    <label class="field-label">
                        Enter your video topic
                    </label>


                    <input
                        id="topicInput"
                        placeholder="Enter topic"
                    >


                    <button
                        class="action-btn"
                        id="generateText"
                    >
                        Generate
                    </button>


                    <div class="result" id="textResult"></div>

                `

            );


            document.getElementById('generateText').onclick = () => {

                const t = document.getElementById('topicInput')
                    .value.trim();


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

                        .concat([

                            '#YouTube',

                            '#Shorts',

                            '#ContentCreator'

                        ])

                        .join(' ');

                }


                document.getElementById('textResult').textContent =
                    result;

            };

        }



        // =====================================
        // QR CODE GENERATOR
        // =====================================

        if (tool === 'qr') {

            showTool('QR Code Generator', `

                <label class="field-label">
                    Enter URL or Text
                </label>


                <input
                    id="qrText"
                    placeholder="https://example.com"
                >


                <button
                    class="action-btn"
                    id="makeQr"
                >
                    Create QR Code
                </button>


                <div id="qrResult" class="result"></div>

            `);


            document.getElementById('makeQr').onclick = () => {

                const v = document.getElementById('qrText')
                    .value.trim();

                const result = document.getElementById('qrResult');


                if (!v) {

                    result.textContent =
                        'Please enter text or a link.';

                    return;

                }


                const img = document.createElement('img');

                img.alt = 'Generated QR Code';

                img.width = 180;

                img.height = 180;


                img.src =
                    'https://api.qrserver.com/v1/create-qr-code/?size=180x180&data='
                    + encodeURIComponent(v);


                result.replaceChildren(img);

            };

        }



        // =====================================
        // IMAGE RESIZER
        // =====================================

        if (tool === 'image') {

            showTool('Image Resizer', `

                <label class="field-label">
                    Choose Image
                </label>


                <input
                    id="imageFile"
                    type="file"
                    accept="image/*"
                >


                <label class="field-label">
                    Width in pixels
                </label>


                <input
                    id="imageWidth"
                    type="number"
                    value="1280"
                    min="1"
                >


                <button
                    class="action-btn"
                    id="resizeImage"
                >
                    Resize Image
                </button>


                <div id="imageResult" class="result"></div>

            `);


            document.getElementById('resizeImage').onclick = () => {

                const file =
                    document.getElementById('imageFile').files[0];

                const width =
                    Number(document.getElementById('imageWidth').value);

                const result =
                    document.getElementById('imageResult');


                if (!file || !width || width < 1) {

                    result.textContent =
                        'Choose an image and enter a valid width.';

                    return;

                }


                if (!file.type.startsWith('image/')) {

                    result.textContent =
                        'Please select a valid image.';

                    return;

                }


                const img = new Image();

                const url = URL.createObjectURL(file);


                img.onload = () => {

                    const canvas = document.createElement('canvas');

                    const height = Math.round(
                        img.height * width / img.width
                    );


                    canvas.width = width;

                    canvas.height = height;


                    canvas.getContext('2d').drawImage(
                        img,
                        0,
                        0,
                        width,
                        height
                    );


                    canvas.toBlob(blob => {

                        URL.revokeObjectURL(url);


                        if (!blob) {

                            result.textContent =
                                'Unable to resize this image.';

                            return;

                        }


                        const output = URL.createObjectURL(blob);

                        const link = document.createElement('a');


                        link.href = output;

                        link.download = 'resized-image.png';

                        link.textContent = 'Download Resized Image';


                        result.textContent =
                            `Done: ${width} × ${height} `;

                        result.appendChild(link);


                        link.addEventListener('click', () => {

                            setTimeout(() => {

                                URL.revokeObjectURL(output);

                            }, 1000);

                        });

                    }, 'image/png');

                };


                img.onerror = () => {

                    URL.revokeObjectURL(url);

                    result.textContent =
                        'Unable to load this image.';

                };


                img.src = url;

            };

        }



        // =====================================
        // YOUTUBE THUMBNAIL SIZE GUIDE
        // =====================================

        if (tool === 'thumbnail') {

            showTool('YouTube Thumbnail Size Guide', `

                <div class="result">

                    Recommended size: 1280 × 720 pixels

                    <br>

                    Aspect Ratio: 16:9

                    <br>

                    Recommended formats: JPG and PNG

                    <br>

                    Keep your thumbnail clear and readable.

                </div>

            `);

        }


    });

});


// =====================================
// END OF SMARTTOOLSHUB SCRIPT
// =====================================
