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


// MOVING TOOL TICKER: open the matching tool when a ticker item is tapped.
document.querySelectorAll('[data-ticker-tool]').forEach(item => {
    item.addEventListener('click', () => {
        const tool = item.dataset.tickerTool;
        const matchingButton = document.querySelector('[data-tool="' + tool + '"]');
        if (matchingButton) {
            matchingButton.click();
        }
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

        // Count anonymous tool opens; do not send personal information.
        fetch('/api/analytics/event', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ tool })
        }).catch(() => {});

        if (tool === 'analytics') {
            showTool('SmartToolsHub Usage Analytics', `
                <p class="studio-note">Anonymous, aggregated tool-open counts from the last 30 days. No names, email addresses, or personal profiles are stored.</p>
                <div id="analyticsSummary" class="result" aria-live="polite">Loading usage data…</div>
                <div id="analyticsTop" class="studio-frames"></div>
                <div id="analyticsDaily" class="studio-frames"></div>
            `);
            fetch('/api/analytics/stats')
                .then(response => {
                    if (!response.ok) throw new Error('Analytics data is not available yet.');
                    return response.json();
                })
                .then(data => {
                    const summary = document.getElementById('analyticsSummary');
                    const top = document.getElementById('analyticsTop');
                    const daily = document.getElementById('analyticsDaily');
                    if (!summary || !top || !daily) return;
                    summary.textContent = 'Total tool opens (last 30 days): ' + data.total + ' | Active tools: ' + data.activeTools;
                    top.replaceChildren();
                    const heading = document.createElement('strong');
                    heading.textContent = 'Most-used tools';
                    top.append(heading);
                    if (!data.tools.length) {
                        const empty = document.createElement('p');
                        empty.textContent = 'No usage recorded yet. Open a tool and check again.';
                        top.append(empty);
                    }
                    const toolNames = {
                        thumbmaker: 'YouTube Thumbnail Maker',
                        title: 'YouTube Title Generator',
                        hashtags: 'Hashtag Generator',
                        words: 'Word Counter',
                        case: 'Text Case Converter',
                        qr: 'QR Code Generator',
                        password: 'Password Generator',
                        image: 'Image Tools',
                        thumbnail: 'Thumbnail Tools',
                        designstudio: 'AI Design Studio'
                    };
                    data.tools.forEach(item => {
                        const row = document.createElement('p');
                        const readableName = toolNames[item.tool] || item.tool.replace(/[-_]/g, ' ').replace(/\\b\\w/g, char => char.toUpperCase());
                        row.textContent = readableName + ': ' + item.opens + ' opens';
                        top.append(row);
                    });
                    daily.replaceChildren();
                    const dailyHeading = document.createElement('strong');
                    dailyHeading.textContent = 'Daily activity';
                    daily.append(dailyHeading);
                    data.days.forEach(item => {
                        const row = document.createElement('p');
                        row.textContent = item.day + ': ' + item.opens + ' opens';
                        daily.append(row);
                    });
                })
                .catch(error => {
                    const summary = document.getElementById('analyticsSummary');
                    if (summary) summary.textContent = error.message + ' The database table may need setup.';
                });
            return;
        }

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
                <label class="field-label" for="caseText">Enter or paste your text</label>
                <textarea id="caseText" class="field-input" rows="6" placeholder="Type or paste your text here..."></textarea>

                <label class="field-label" for="caseResult">Converted text</label>
                <textarea id="caseResult" class="field-input" rows="6" placeholder="Your converted text will appear here..." readonly></textarea>

                <div class="case-actions">
                    <button class="action-btn" id="upperCase" type="button">UPPERCASE</button>
                    <button class="action-btn" id="lowerCase" type="button">lowercase</button>
                    <button class="action-btn" id="titleCase" type="button">Title Case</button>
                    <button class="action-btn" id="sentenceCase" type="button">Sentence case</button>
                    <button class="action-btn" id="alternateCase" type="button">aLtErNaTe cAsE</button>
                    <button class="action-btn" id="inverseCase" type="button">iNVERSE cASE</button>
                </div>
                <div class="case-final-actions">
                    <h4>Final Actions</h4>
                    <button class="action-btn" id="copyCase" type="button">📋 Copy Converted Text</button>
                    <button class="action-btn" id="clearCase" type="button">✖ Clear All</button>
                </div>
                <small id="caseStatus" class="field-help" aria-live="polite">Choose a case style to convert your text.</small>
            `);

            const caseText = document.getElementById('caseText');
            const caseResult = document.getElementById('caseResult');
            const caseStatus = document.getElementById('caseStatus');
            const convertCase = converter => {
                const source = caseText.value;
                caseResult.value = converter(source);
                caseStatus.textContent = source.trim() ? 'Text converted successfully.' : 'Enter some text first.';
            };
            const titleCase = value => value.toLowerCase().replace(/\b([\p{L}\p{N}])/gu, char => char.toUpperCase());
            const sentenceCase = value => {
                let atSentenceStart = true;
                return value.toLowerCase().replace(/[\p{L}\p{N}]+|[.!?]+/gu, token => {
                    if (/^[.!?]+$/.test(token)) {
                        atSentenceStart = true;
                        return token;
                    }
                    if (atSentenceStart) {
                        atSentenceStart = false;
                        return token.charAt(0).toUpperCase() + token.slice(1);
                    }
                    return token;
                });
            };

            document.getElementById('upperCase').onclick = () => convertCase(value => value.toUpperCase());
            document.getElementById('lowerCase').onclick = () => convertCase(value => value.toLowerCase());
            document.getElementById('titleCase').onclick = () => convertCase(titleCase);
            document.getElementById('sentenceCase').onclick = () => convertCase(sentenceCase);
            document.getElementById('alternateCase').onclick = () => convertCase(value => {
                let upper = false;
                return [...value].map(char => {
                    if (!/\p{L}/u.test(char)) return char;
                    upper = !upper;
                    return upper ? char.toUpperCase() : char.toLowerCase();
                }).join('');
            });
            document.getElementById('inverseCase').onclick = () => convertCase(value => [...value].map(char =>
                char === char.toUpperCase() ? char.toLowerCase() : char.toUpperCase()
            ).join(''));
            document.getElementById('copyCase').onclick = async () => {
                if (!caseResult.value) {
                    caseStatus.textContent = 'There is no converted text to copy.';
                    return;
                }
                try {
                    await navigator.clipboard.writeText(caseResult.value);
                    caseStatus.textContent = 'Converted text copied.';
                } catch {
                    caseResult.focus();
                    caseResult.select();
                    caseStatus.textContent = 'Select the text and copy it manually.';
                }
            };
            document.getElementById('clearCase').onclick = () => {
                caseText.value = '';
                caseResult.value = '';
                caseStatus.textContent = 'Both text boxes cleared.';
                caseText.focus();
            };
        }


        // =====================================
        // PASSWORD GENERATOR
        // =====================================

        if (tool === 'password') {

            showTool('Password Generator', `
                <p class="field-help">Create a strong password for your account. Choose whether it is for a social website or a social app.</p>

                <label class="field-label" for="passCategory">Account Category</label>
                <select id="passCategory" class="field-input">
                    <option value="websites">Social Websites</option>
                    <option value="apps">Social Apps</option>
                    <option value="other">Other Accounts</option>
                </select>

                <label class="field-label" for="passPlatform">Website / App</label>
                <select id="passPlatform" class="field-input"></select>

                <label class="field-label" for="passLen">Password Length</label>
                <input id="passLen" class="field-input" type="number" min="8" max="64" value="16">

                <div class="password-options">
                    <label><input type="checkbox" id="passUpper" checked> Uppercase (A–Z)</label>
                    <label><input type="checkbox" id="passLower" checked> Lowercase (a–z)</label>
                    <label><input type="checkbox" id="passNumbers" checked> Numbers (0–9)</label>
                    <label><input type="checkbox" id="passSymbols" checked> Symbols (!@#$)</label>
                </div>

                <button class="action-btn" id="makePass" type="button">Generate Strong Password</button>
                <label class="field-label" for="passResult">Your New Password</label>
                <div class="result" id="passResult" aria-live="polite">Your password will appear here.</div>
                <button class="action-btn" id="copyPass" type="button">Copy Password</button>
                <p class="field-help" id="passStatus" role="status" aria-live="polite"></p>
                <p class="field-help">For security, use a different password for each account. Do not share your password with anyone.</p>
                <div class="field-help" role="note" style="border:1px solid #d6a84f;border-radius:10px;padding:12px;background:rgba(214,168,79,.10);">
                    <strong>★ Important Notice:</strong> Passwords are generated in your browser using its secure random-number feature. SmartToolsHub does not collect or store the generated password. You choose whether and where to use it and are responsible for keeping it safe. This is an independent password-generation tool, not an official service of any listed website or app. Password rules vary by platform, and we cannot guarantee that every generated password will be accepted or that an account will remain secure. Use this tool at your own discretion.
                </div>
            `);

            const passPlatforms = {
                websites: ['YouTube', 'Facebook', 'Instagram', 'X (Twitter)', 'LinkedIn', 'Pinterest', 'Reddit'],
                apps: ['WhatsApp', 'Telegram', 'TikTok', 'Snapchat', 'Threads', 'Discord'],
                other: ['Email Account', 'Gaming Account', 'Shopping Account', 'Other']
            };
            const categorySelect = document.getElementById('passCategory');
            const platformSelect = document.getElementById('passPlatform');
            const passwordOutput = document.getElementById('passResult');
            const passStatus = document.getElementById('passStatus');

            function updatePassPlatforms() {
                platformSelect.replaceChildren();
                passPlatforms[categorySelect.value].forEach(name => {
                    const option = document.createElement('option');
                    option.value = name;
                    option.textContent = name;
                    platformSelect.append(option);
                });
            }
            categorySelect.addEventListener('change', updatePassPlatforms);
            updatePassPlatforms();

            function secureRandomIndex(max) {
                const limit = Math.floor(0x100000000 / max) * max;
                const value = new Uint32Array(1);
                do { crypto.getRandomValues(value); } while (value[0] >= limit);
                return value[0] % max;
            }

            document.getElementById('makePass').onclick = () => {
                const lengthValue = Number(document.getElementById('passLen').value);
                const length = Math.max(8, Math.min(64, Number.isFinite(lengthValue) ? Math.floor(lengthValue) : 16));
                document.getElementById('passLen').value = length;

                const groups = [];
                if (document.getElementById('passUpper').checked) groups.push('ABCDEFGHJKLMNPQRSTUVWXYZ');
                if (document.getElementById('passLower').checked) groups.push('abcdefghijkmnopqrstuvwxyz');
                if (document.getElementById('passNumbers').checked) groups.push('23456789');
                if (document.getElementById('passSymbols').checked) groups.push('!@#$%&*_-+=');

                if (!groups.length) {
                    passwordOutput.textContent = 'Please select at least one character type.';
                    passStatus.textContent = '';
                    return;
                }

                if (length < groups.length) {
                    passwordOutput.textContent = 'Increase the length to match the selected character types.';
                    passStatus.textContent = '';
                    return;
                }

                const allChars = groups.join('');
                const chars = groups.map(group => group[secureRandomIndex(group.length)]);
                while (chars.length < length) chars.push(allChars[secureRandomIndex(allChars.length)]);

                for (let i = chars.length - 1; i > 0; i--) {
                    const j = secureRandomIndex(i + 1);
                    [chars[i], chars[j]] = [chars[j], chars[i]];
                }

                passwordOutput.textContent = chars.join('');
                passStatus.textContent = 'Strong password generated for ' + platformSelect.value + '.';
            };

            document.getElementById('copyPass').onclick = async () => {
                const value = passwordOutput.textContent;
                if (!value || value === 'Your password will appear here.' || value.startsWith('Please ') || value.startsWith('Increase ')) {
                    passStatus.textContent = 'Generate a password first.';
                    return;
                }
                try {
                    if (navigator.clipboard && window.isSecureContext) {
                        await navigator.clipboard.writeText(value);
                    } else {
                        const area = document.createElement('textarea');
                        area.value = value;
                        area.setAttribute('readonly', '');
                        area.style.position = 'fixed';
                        area.style.opacity = '0';
                        document.body.appendChild(area);
                        area.select();
                        const copied = document.execCommand('copy');
                        area.remove();
                        if (!copied) throw new Error('Copy unavailable');
                    }
                    passStatus.textContent = 'Password copied. Keep it private and secure.';
                } catch (error) {
                    passStatus.textContent = 'Copy failed. Please select and copy manually.';
                }
            };
        }

        // =====================================
        // YOUTUBE TITLE AND HASHTAG GENERATOR
        // =====================================

        if (tool === 'title' || tool === 'hashtags') {

            showTool(
                tool === 'title' ? 'YouTube Title & Description Generator' : 'Hashtag Generator',
                `
                    <label class="field-label" for="socialPlatformSelect">Select Social Media Platform</label>
                    <select id="socialPlatformSelect" class="field-input">
                        <option value="youtube">YouTube</option><option value="instagram">Instagram</option>
                        <option value="facebook">Facebook</option><option value="tiktok">TikTok</option>
                        <option value="x">X</option><option value="reddit">Reddit</option>
                        <option value="pinterest">Pinterest</option><option value="linkedin">LinkedIn</option>
                        <option value="threads">Threads</option><option value="whatsapp">WhatsApp Status</option>
                        <option value="snapchat">Snapchat</option><option value="rednote">RedNote (小红书)</option>
                    </select>
                    <small id="platformLimitInfo" class="field-help">Choose a platform to tailor your results.</small>
                    <label class="field-label">Enter your video topic</label>
                    <input id="topicInput" placeholder="Example: Easy Cooking Tips">

                    <button class="action-btn" id="generateText" type="button">Generate</button>

                    ${tool === 'title' ? `
                        <label class="field-label">Generated Titles</label>
                        <div id="textResult" class="result" aria-live="polite">Your title ideas will appear here</div>
                        <span id="copyTitleStatus" role="status" aria-live="polite"></span>
                        <label class="field-label" for="descriptionTitleSelect">Select a title to create its matching description</label>
                        <select id="descriptionTitleSelect" class="field-input"></select>
                        <label class="field-label">Platform Description</label>
                        <textarea id="descriptionResult" class="result" rows="18" readonly placeholder="Your description will appear here"></textarea>
                        <button class="action-btn" id="copyDescription" type="button">Copy Description</button>
                        <span id="copyDescriptionStatus" role="status" aria-live="polite"></span>
                    ` : `
                        <label class="field-label">All Generated Hashtags (together)</label>
                        <div class="result" id="textResult" aria-live="polite">Your hashtags will appear together here</div>
                        <button class="action-btn" id="copyAllHashtags" type="button">Copy Hashtags</button>
                        <span id="copyHashtagStatus" role="status" aria-live="polite"></span>
                        <label class="field-label">SEO Keywords</label>
                        <textarea id="hashtagSeoKeywords" class="result" rows="4" readonly placeholder="Search-focused SEO keywords will appear here"></textarea>
                        <button class="action-btn" id="copyHashtagSeoKeywords" type="button">Copy SEO Keywords</button>
                        <span id="copyHashtagSeoKeywordsStatus" role="status" aria-live="polite"></span>
                        <label class="field-label">Related Keywords</label>
                        <textarea id="hashtagRelatedKeywords" class="result" rows="4" readonly placeholder="Related topic keywords will appear here"></textarea>
                        <button class="action-btn" id="copyHashtagRelatedKeywords" type="button">Copy Related Keywords</button>
                        <span id="copyHashtagRelatedKeywordsStatus" role="status" aria-live="polite"></span>
                        <label class="field-label">Platform Caption / Description</label>
                        <textarea id="hashtagDescription" class="result" rows="10" readonly placeholder="Your caption will appear here"></textarea>
                        <button class="action-btn" id="copyHashtagDescription" type="button">Copy Caption</button>
                        <span id="copyHashtagDescriptionStatus" role="status" aria-live="polite"></span>
                    `}
                `
            );

            const copyText = async (value, statusElement) => {
                if (!value.trim()) {
                    statusElement.textContent = 'Generate content first.';
                    return;
                }
                try {
                    if (navigator.clipboard && window.isSecureContext) {
                        await navigator.clipboard.writeText(value);
                    } else {
                        const area = document.createElement('textarea');
                        area.value = value;
                        area.setAttribute('readonly', '');
                        area.style.position = 'fixed';
                        area.style.opacity = '0';
                        document.body.appendChild(area);
                        area.select();
                        const copied = document.execCommand('copy');
                        area.remove();
                        if (!copied) throw new Error('Copy unavailable');
                    }
                    statusElement.textContent = 'Copied successfully!';
                } catch (error) {
                    statusElement.textContent = 'Copy failed. Please select and copy manually.';
                }
            };

            document.getElementById('generateText').onclick = () => {
                const topic = document.getElementById('topicInput').value.trim();
                const output = document.getElementById('textResult');

                if (!topic) {
                    output.textContent = 'Please enter a topic first.';
                    if (tool === 'title') document.getElementById('descriptionResult').value = '';
                    return;
                }

                if (tool === 'title') {
                    const rules = {
                        youtube:{name:'YouTube',title:100,desc:5000,style:'video description with an overview, useful details and viewer call to action'},
                        instagram:{name:'Instagram',title:80,desc:2200,style:'engaging Reel caption with a strong opening and relevant hashtags'},
                        facebook:{name:'Facebook',title:80,desc:1000,style:'friendly community post with context and a question'},
                        tiktok:{name:'TikTok',title:80,desc:2200,style:'short video caption with a quick hook and relevant hashtags'},
                        x:{name:'X',title:70,desc:280,style:'concise post with a direct hook and key message'},
                        reddit:{name:'Reddit',title:100,desc:5000,style:'community discussion with context and an open question'},
                        pinterest:{name:'Pinterest',title:100,desc:500,style:'search-friendly Pin title and concise description'},
                        linkedin:{name:'LinkedIn',title:100,desc:3000,style:'professional post with an insight and practical takeaway'},
                        threads:{name:'Threads',title:80,desc:500,style:'short conversational post inviting a reply'},
                        whatsapp:{name:'WhatsApp Status',title:60,desc:700,style:'brief friendly status update'},
                        snapchat:{name:'Snapchat',title:60,desc:250,style:'very short casual story caption'},
                        rednote:{name:'RedNote',title:20,desc:1000,style:'compact lifestyle-note caption with a clear hook'}
                    };
                    const key=document.getElementById('socialPlatformSelect').value;
                    const rule=rules[key]||rules.youtube;
                    document.getElementById('platformLimitInfo').textContent=rule.name+' safe target: title up to '+rule.title+' characters; description up to '+rule.desc+' characters. These are conservative working targets, not guaranteed platform-enforced limits.';
                    const fit=(value,limit)=>{
                        const clean=value.replace(/\\s+/g,' ').trim();
                        if(clean.length<=limit)return clean;
                        const cut=clean.slice(0,Math.max(0,limit-1)), space=cut.lastIndexOf(' ');
                        return (space>limit*0.65?cut.slice(0,space):cut).trim()+'…';
                    };
                    const titles=[
                        topic+' | Complete Guide for Beginners',
                        'I Tried '+topic+' — Here’s What Happened',
                        'Top Tips for '+topic+' You Should Know',
                        'The Ultimate '+topic+' Guide',
                        topic+': Important Tips, Ideas and Things to Know'
                    ].map(t=>fit(t,rule.title));
                    output.replaceChildren();
                    titles.forEach((title,index)=>{
                        const card=document.createElement('div'); card.className='title-result-item';
                        card.style.cssText='display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:10px;margin:8px 0;border:1px solid var(--border-color, #ddd);border-radius:8px;';
                        const label=document.createElement('span'); label.textContent=title; label.style.cssText='flex:1;min-width:180px;overflow-wrap:anywhere;';
                        const button=document.createElement('button'); button.type='button'; button.className='action-btn'; button.textContent='Copy Title '+(index+1);
                        button.addEventListener('click',()=>copyText(title,document.getElementById('copyTitleStatus')));
                        card.append(label,button); output.appendChild(card);
                    });
                    const titleSelect=document.getElementById('descriptionTitleSelect');
                    titleSelect.replaceChildren();
                    titles.forEach((title,index)=>{const option=document.createElement('option');option.value=String(index);option.textContent=title;titleSelect.appendChild(option);});
                    const openers={youtube:'In this video, we explore',instagram:'Here is a quick look at',facebook:'Let’s talk about',tiktok:'Quick guide:',x:'A quick note about',reddit:'I wanted to discuss',pinterest:'Discover ideas about',linkedin:'A useful perspective on',threads:'Let’s discuss',whatsapp:'A quick update about',snapchat:'Today’s topic:',rednote:'来看看'};
                    const ctas={youtube:'Watch the full video and subscribe for more.',instagram:'Save this post and share your thoughts in the comments.',facebook:'What do you think? Share your experience below.',tiktok:'Follow for more short videos.',x:'What is your take? Reply with a useful point.',reddit:'What would you add? Keep the discussion helpful.',pinterest:'Save this idea to a relevant board.',linkedin:'Share your professional insight in the comments.',threads:'Add your perspective to the conversation.',whatsapp:'Share this status with someone who may find it useful.',snapchat:'Send this to a friend who might enjoy it.',rednote:'欢迎分享你的想法。'};
                    const renderDescription=()=>{
                        const n=Number(titleSelect.value)||0, selected=titles[n]||titles[0];
                        const intro=(openers[key]||openers.youtube)+' '+topic+'. This content follows the selected title “'+selected+'” and is written as a '+rule.style+'.';
                        const details='Start with the main idea and explain it clearly. Include only examples, steps and details actually shown in your content. Keep the message organised and easy to understand. Use relevant keywords naturally; avoid unrelated hashtags, exaggerated claims or misleading promises. Check facts and links before publishing.';
                        const description=intro+'\\n\\n'+details+'\\n\\n'+(ctas[key]||ctas.youtube);
                        document.getElementById('descriptionResult').value=fit(description,rule.desc);
                        document.getElementById('copyDescriptionStatus').textContent='';
                    };
                    titleSelect.onchange=renderDescription;
                    renderDescription();
                    document.getElementById('copyTitleStatus').textContent='';
                    document.getElementById('copyDescriptionStatus').textContent='';
                } else {
                    const hashtagRules = {
                        youtube:{name:'YouTube',limit:5,desc:5000,tags:['YouTube','YouTubeShorts','VideoCreator','Subscribe']},
                        instagram:{name:'Instagram',limit:5,desc:2200,tags:['Instagram','Reels','ExplorePage']},
                        facebook:{name:'Facebook',limit:5,desc:1000,tags:['Facebook','Community','Trending']},
                        tiktok:{name:'TikTok',limit:5,desc:2200,tags:['TikTok','ForYou','FYP','TikTokVideo']},
                        x:{name:'X',limit:2,desc:280,tags:['X','Discussion']},
                        reddit:{name:'Reddit',limit:5,desc:5000,tags:['Reddit','Discussion','Community']},
                        pinterest:{name:'Pinterest',limit:5,desc:500,tags:['Pinterest','Ideas','Inspiration']},
                        linkedin:{name:'LinkedIn',limit:5,desc:3000,tags:['LinkedIn','Professional','Career']},
                        threads:{name:'Threads',limit:5,desc:500,tags:['Threads','Conversation','Community']},
                        whatsapp:{name:'WhatsApp Status',limit:5,desc:700,tags:['WhatsAppStatus','Status','Share']},
                        snapchat:{name:'Snapchat',limit:5,desc:250,tags:['Snapchat','SnapStory','Daily']},
                        rednote:{name:'RedNote',limit:5,desc:1000,tags:['RedNote','Lifestyle','Inspiration']}
                    };
                    const key=document.getElementById('socialPlatformSelect').value;
                    const rule=hashtagRules[key]||hashtagRules.youtube;
                    const cleanWords=topic.split(/\\s+/).map(word=>word.replace(/[^\\p{L}\\p{N}]/gu,'')).filter(Boolean);
                    const topicTags=cleanWords.map(word=>'#'+word);
                    const tags=[...new Set([...topicTags,...rule.tags.map(tag=>'#'+tag)])].slice(0,rule.limit);
                    const tagStatus=document.getElementById('copyHashtagStatus');
                    output.textContent=tags.join(' ');
                    document.getElementById('platformLimitInfo').textContent=rule.name+': up to '+rule.limit+' suggested hashtags. This is a conservative working target, not a guaranteed platform limit.';
                    const base=cleanWords.join(' ');
                    const related=[base,base+' tips',base+' ideas',base+' guide','how to '+base,'best '+base+' for beginners',base+' examples',base+' tutorial'];
                    const seo=[base+'',base+' tips and tricks','how to '+base,'best '+base,' '+base+' for beginners',base+' ideas and inspiration',base+' step by step',base+' guide'];
                    const uniqueList=list=>[...new Set(list.map(v=>v.trim()).filter(Boolean))].slice(0,8);
                    document.getElementById('hashtagRelatedKeywords').value=uniqueList(related).join(', ');
                    document.getElementById('hashtagSeoKeywords').value=uniqueList(seo).join(', ');
                    const caption='Explore '+topic+' with this post. Find helpful ideas, useful information and relevant details about the topic. Save this post or share your thoughts with the community.\\n\\n'+tags.join(' ');
                    const fitCaption=caption.length>rule.desc?caption.slice(0,Math.max(0,rule.desc-1)).trimEnd()+'…':caption;
                    document.getElementById('hashtagDescription').value=fitCaption;
                    document.getElementById('copyHashtagDescriptionStatus').textContent='';
                    document.getElementById('copyHashtagSeoKeywordsStatus').textContent='';
                    document.getElementById('copyHashtagRelatedKeywordsStatus').textContent='';
                    tagStatus.textContent='';
                }
            };

            if (tool === 'title') {
                document.getElementById('copyDescription').onclick = () =>
                    copyText(document.getElementById('descriptionResult').value, document.getElementById('copyDescriptionStatus'));
            } else {
                document.getElementById('copyAllHashtags').onclick = () => {
                    copyText(document.getElementById('textResult').textContent,document.getElementById('copyHashtagStatus'));
                };
                document.getElementById('copyHashtagDescription').onclick = () =>
                    copyText(document.getElementById('hashtagDescription').value,document.getElementById('copyHashtagDescriptionStatus'));
                document.getElementById('copyHashtagSeoKeywords').onclick = () =>
                    copyText(document.getElementById('hashtagSeoKeywords').value,document.getElementById('copyHashtagSeoKeywordsStatus'));
                document.getElementById('copyHashtagRelatedKeywords').onclick = () =>
                    copyText(document.getElementById('hashtagRelatedKeywords').value,document.getElementById('copyHashtagRelatedKeywordsStatus'));
            }
        }

        // =====================================
        // QR CODE GENERATOR
        // =====================================

        if (tool === 'qr') {

            showTool('QR Code Generator', `
                <label class="field-label" for="qrType">What do you want to turn into a QR code?</label>
                <select id="qrType" class="field-input">
                    <option value="youtube">YouTube Link</option>
                    <option value="tiktok">TikTok Link</option>
                    <option value="instagram">Instagram Link</option>
                    <option value="facebook">Facebook Link</option>
                    <option value="whatsapp">WhatsApp Link</option>
                    <option value="telegram">Telegram Link</option>
                    <option value="x">X (Twitter) Link</option>
                    <option value="linkedin">LinkedIn Link</option>
                    <option value="pinterest">Pinterest Link</option>
                    <option value="snapchat">Snapchat Link</option>
                    <option value="website">Website URL</option>
                    <option value="text">Plain Text</option>
                    <option value="phone">Phone Number</option>
                </select>

                <label class="field-label" id="qrInputLabel" for="qrText">Paste your YouTube link</label>
                <input id="qrText" class="field-input" type="text" placeholder="https://www.youtube.com/...">

                <label class="field-label" for="qrSize">QR Code Size: <strong id="qrSizeValue">512 × 512 px</strong></label>
                <input id="qrSize" class="field-input" type="range" min="256" max="1024" step="64" value="512">
                <small class="field-help">For easier scanning, keep the QR code large, black on white, and avoid very long text.</small>

                <button class="action-btn" id="makeQr" type="button">Generate QR Code</button>
                <div id="qrResult" class="qr-result" aria-live="polite"></div>
            `);

            const qrType = document.getElementById('qrType');
            const qrText = document.getElementById('qrText');
            const qrLabel = document.getElementById('qrInputLabel');
            const qrSize = document.getElementById('qrSize');
            const qrSizeValue = document.getElementById('qrSizeValue');
            const qrResult = document.getElementById('qrResult');

            const qrModes = {
                youtube: ['Paste your YouTube link', 'https://www.youtube.com/...'],
                tiktok: ['Paste your TikTok link', 'https://www.tiktok.com/@...'],
                instagram: ['Paste your Instagram link', 'https://www.instagram.com/...'],
                facebook: ['Paste your Facebook link', 'https://www.facebook.com/...'],
                whatsapp: ['Paste your WhatsApp link', 'https://wa.me/...'],
                telegram: ['Paste your Telegram link', 'https://t.me/...'],
                x: ['Paste your X profile or post link', 'https://x.com/...'],
                linkedin: ['Paste your LinkedIn link', 'https://www.linkedin.com/...'],
                pinterest: ['Paste your Pinterest link', 'https://www.pinterest.com/...'],
                snapchat: ['Paste your Snapchat link', 'https://www.snapchat.com/...'],
                website: ['Enter your website URL', 'https://example.com'],
                text: ['Enter any text', 'Type your text here...'],
                phone: ['Enter phone number with country code', '+923001234567']
            };

            const updateQrMode = () => {
                const mode = qrModes[qrType.value];
                qrLabel.textContent = mode[0];
                qrText.placeholder = mode[1];
                qrText.type = 'text';
                qrText.inputMode = qrType.value === 'phone' ? 'tel' : 'text';
                qrText.value = '';
                qrResult.replaceChildren();
            };
            qrType.addEventListener('change', updateQrMode);
            qrSize.addEventListener('input', () => {
                qrSizeValue.textContent = qrSize.value + ' × ' + qrSize.value + ' px';
            });

            document.getElementById('makeQr').onclick = () => {
                const raw = qrText.value.trim();
                const mode = qrType.value;
                if (!raw) {
                    qrResult.textContent = 'Please enter a link, text, or phone number first.';
                    return;
                }

                let payload = raw;
                if (mode === 'phone') {
                    const phone = raw.replace(/[\s().-]/g, '');
                    if (!/^\+?[0-9]{7,15}$/.test(phone)) {
                        qrResult.textContent = 'Enter a valid phone number with country code, for example +923001234567.';
                        return;
                    }
                    payload = 'tel:' + phone;
                } else if (mode !== 'text') {
                    try {
                        const parsed = new URL(raw);
                        if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('Invalid protocol');
                        payload = parsed.href;
                    } catch {
                        qrResult.textContent = 'Please enter a complete valid link beginning with https://';
                        return;
                    }
                }

                const size = Number(qrSize.value);
                const img = document.createElement('img');
                img.alt = 'Generated QR Code';
                img.width = size;
                img.height = size;
                img.style.width = 'min(100%, ' + size + 'px)';
                img.style.height = 'auto';
                // Use high error correction and a clear quiet-zone margin for better camera scanning.
                const qrUrl = 'https://api.qrserver.com/v1/create-qr-code/?size='
                    + size + 'x' + size
                    + '&format=png&ecc=H&margin=4&qzone=4&color=000000&bgcolor=ffffff&data='
                    + encodeURIComponent(payload);
                img.src = qrUrl;

                img.onload = () => {
                    const actions = document.createElement('div');
                    actions.className = 'qr-actions';

                    const download = document.createElement('button');
                    download.className = 'action-btn qr-download';
                    download.type = 'button';
                    download.textContent = '⬇ Download QR Code';

                    const share = document.createElement('button');
                    share.className = 'action-btn qr-share';
                    share.type = 'button';
                    share.textContent = '↗ Share QR Code';

                    const status = document.createElement('small');
                    status.className = 'field-help';
                    status.setAttribute('aria-live', 'polite');

                    download.onclick = async () => {
                        download.disabled = true;
                        download.textContent = 'Preparing download...';
                        try {
                            const response = await fetch(img.src, { mode: 'cors', cache: 'no-store' });
                            if (!response.ok) throw new Error('Download request failed');
                            const blob = await response.blob();
                            if (!blob.type.includes('image')) throw new Error('Image data unavailable');
                            const objectUrl = URL.createObjectURL(blob);
                            const anchor = document.createElement('a');
                            anchor.href = objectUrl;
                            anchor.download = 'smarttoolshub-qr-' + size + 'px.png';
                            document.body.appendChild(anchor);
                            anchor.click();
                            anchor.remove();
                            setTimeout(() => URL.revokeObjectURL(objectUrl), 30000);
                            status.textContent = 'QR Code download started.';
                        } catch {
                            // Some mobile browsers block cross-origin downloads; open the image as a fallback.
                            window.open(img.src, '_blank', 'noopener');
                            status.textContent = 'QR image opened in a new tab. Use your browser menu to download or save it.';
                        } finally {
                            download.disabled = false;
                            download.textContent = '⬇ Download QR Code';
                        }
                    };

                    share.onclick = async () => {
                        const siteUrl = window.location.origin || 'https://smarttoolshub-7ag.pages.dev';
                        const shareText = 'I created this QR Code using SmartToolsHub. Try our free tools: ' + siteUrl;
                        try {
                            const response = await fetch(img.src, { mode: 'cors' });
                            if (!response.ok) throw new Error('QR image unavailable');
                            const blob = await response.blob();
                            const file = new File([blob], 'smarttoolshub-qr-' + size + 'px.png', { type: blob.type || 'image/png' });
                            if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
                                await navigator.share({
                                    files: [file],
                                    title: 'QR Code from SmartToolsHub',
                                    text: shareText
                                });
                            } else if (navigator.share) {
                                await navigator.share({
                                    title: 'QR Code from SmartToolsHub',
                                    text: shareText + ' QR image: ' + img.src,
                                    url: siteUrl
                                });
                            } else {
                                await navigator.clipboard.writeText(shareText + ' QR image: ' + img.src);
                                status.textContent = 'Share details copied. You can paste them into any app.';
                            }
                        } catch (error) {
                            if (error && error.name === 'AbortError') {
                                status.textContent = 'Sharing cancelled.';
                            } else {
                                try {
                                    const fallbackText = shareText + ' QR image: ' + img.src;
                                    if (navigator.clipboard && navigator.clipboard.writeText) {
                                        await navigator.clipboard.writeText(fallbackText);
                                        status.textContent = 'Share details copied. Paste them into WhatsApp or another app.';
                                    } else {
                                        status.textContent = 'Sharing is not supported in this browser. You can copy the QR image link: ' + img.src;
                                    }
                                } catch {
                                    status.textContent = 'Unable to share automatically. QR image link: ' + img.src;
                                }
                            }
                        }
                    };

                    actions.append(download, share);
                    qrResult.replaceChildren(img, actions, status);
                };
                img.onerror = () => {
                    qrResult.textContent = 'QR Code could not be generated. Please check your internet connection and try again.';
                };
                qrResult.textContent = 'Generating your QR Code...';
                qrResult.appendChild(img);
            };

        }


        // =====================================
        // IMAGE RESIZER
        // =====================================

        if (tool === 'image') {
            showTool('Social Media Image Resizer', `
                <p class="field-help">Choose a platform preset or enter custom dimensions. Resize and compress images locally in your browser.</p>

                <label class="field-label" for="imagePreset">Platform / Image Type</label>
                <select id="imagePreset" class="field-input">
                    <optgroup label="YouTube">
                        <option value="1280x720|2|YouTube Thumbnail">YouTube Thumbnail — 1280 × 720</option>
                        <option value="1080x1920|2|YouTube Shorts Cover">YouTube Shorts Cover — 1080 × 1920</option>
                        <option value="2560x1440|6|YouTube Channel Banner">YouTube Channel Banner — 2560 × 1440</option>
                    </optgroup>
                    <optgroup label="Instagram">
                        <option value="1080x1080|2|Instagram Square Post">Instagram Square Post — 1080 × 1080</option>
                        <option value="1080x1350|2|Instagram Portrait Post">Instagram Portrait Post — 1080 × 1350</option>
                        <option value="1080x1920|2|Instagram Story / Reel">Instagram Story / Reel — 1080 × 1920</option>
                    </optgroup>
                    <optgroup label="TikTok & Snapchat">
                        <option value="1080x1920|2|TikTok Video Cover">TikTok Video Cover — 1080 × 1920</option>
                        <option value="1080x1920|2|Snapchat Story">Snapchat Story — 1080 × 1920</option>
                    </optgroup>
                    <optgroup label="Facebook">
                        <option value="1200x630|2|Facebook Shared Image">Facebook Shared Image — 1200 × 630</option>
                        <option value="1080x1080|2|Facebook Square Post">Facebook Square Post — 1080 × 1080</option>
                        <option value="851x315|1|Facebook Cover">Facebook Cover — 851 × 315</option>
                        <option value="1080x1920|2|Facebook Story">Facebook Story — 1080 × 1920</option>
                    </optgroup>
                    <optgroup label="X (Twitter)">
                        <option value="1200x675|2|X Post Image">X Post Image — 1200 × 675</option>
                        <option value="1500x500|2|X Profile Header">X Profile Header — 1500 × 500</option>
                    </optgroup>
                    <optgroup label="Other Platforms">
                        <option value="1000x1500|2|Pinterest Pin">Pinterest Pin — 1000 × 1500</option>
                        <option value="1200x1200|2|LinkedIn Post">LinkedIn Post — 1200 × 1200</option>
                        <option value="1584x396|2|LinkedIn Banner">LinkedIn Banner — 1584 × 396</option>
                        <option value="1280x720|2|Telegram Image">Telegram Image — 1280 × 720</option>
                        <option value="1080x1080|2|Threads Post">Threads Post — 1080 × 1080</option>
                        <option value="custom|2|Custom Size">Custom Size</option>
                    </optgroup>
                </select>

                <label class="field-label" for="imageFile">Upload Image</label>
                <input id="imageFile" class="field-input" type="file" accept="image/jpeg,image/png,image/webp,image/gif">

                <div class="studio-two">
                    <div><label class="field-label" for="imageWidth">Width (px)</label><input id="imageWidth" class="field-input" type="number" min="1" max="4096" value="1280"></div>
                    <div><label class="field-label" for="imageHeight">Height (px)</label><input id="imageHeight" class="field-input" type="number" min="1" max="4096" value="720"></div>
                </div>

                <label class="field-label" for="imageFit">Image Fit</label>
                <select id="imageFit" class="field-input">
                    <option value="cover">Fill frame (crop edges)</option>
                    <option value="contain">Fit whole image (may add blank space)</option>
                    <option value="stretch">Stretch to exact dimensions</option>
                </select>

                <label class="field-label" for="imageFormat">Download Format</label>
                <select id="imageFormat" class="field-input">
                    <option value="image/jpeg">JPG (smaller file)</option>
                    <option value="image/webp">WebP (smaller, modern format)</option>
                    <option value="image/png">PNG (supports transparency)</option>
                </select>

                <div class="studio-two">
                    <div><label class="field-label" for="imageQuality">Quality: <span id="imageQualityLabel">85%</span></label><input id="imageQuality" class="field-input" type="range" min="40" max="100" value="85"></div>
                    <div><label class="field-label" for="imageTargetMB">Target file size (MB)</label><input id="imageTargetMB" class="field-input" type="number" min="0.1" max="20" step="0.1" value="2"></div>
                </div>
                <p class="field-help">Target size is a compression goal, not a guaranteed platform limit. Actual upload limits and recommendations can change.</p>

                <button class="action-btn" id="resizeImage" type="button">Resize &amp; Compress Image</button>
                <div id="imageResult" class="result" aria-live="polite">Your resized image preview and download will appear here.</div>
            `);

            const preset = document.getElementById('imagePreset');
            const widthInput = document.getElementById('imageWidth');
            const heightInput = document.getElementById('imageHeight');
            const targetInput = document.getElementById('imageTargetMB');
            const qualityInput = document.getElementById('imageQuality');
            const qualityLabel = document.getElementById('imageQualityLabel');
            const result = document.getElementById('imageResult');
            let resizedUrl = null;

            preset.addEventListener('change', () => {
                const parts = preset.value.split('|');
                if (parts[0] === 'custom') return;
                const [w,h] = parts[0].split('x');
                widthInput.value = w;
                heightInput.value = h;
                targetInput.value = parts[1];
            });
            qualityInput.addEventListener('input', () => qualityLabel.textContent = qualityInput.value + '%');

            document.getElementById('resizeImage').onclick = async () => {
                const file = document.getElementById('imageFile').files[0];
                const width = Math.floor(Number(widthInput.value));
                const height = Math.floor(Number(heightInput.value));
                const targetMB = Number(targetInput.value);
                const format = document.getElementById('imageFormat').value;
                const fit = document.getElementById('imageFit').value;
                const quality = Number(qualityInput.value) / 100;

                if (!file || !file.type.startsWith('image/')) { result.textContent = 'Please choose a valid image first.'; return; }
                if (file.size > 20 * 1024 * 1024) { result.textContent = 'Please choose an image smaller than 20 MB.'; return; }
                if (!width || !height || width < 1 || height < 1 || width > 4096 || height > 4096) { result.textContent = 'Enter width and height between 1 and 4096 pixels.'; return; }
                if (!Number.isFinite(targetMB) || targetMB < 0.1 || targetMB > 20) { result.textContent = 'Target size must be between 0.1 and 20 MB.'; return; }

                result.textContent = 'Processing image…';
                try {
                    const sourceUrl = URL.createObjectURL(file);
                    const img = new Image();
                    img.onload = async () => {
                        try {
                            const canvas = document.createElement('canvas');
                            canvas.width = width; canvas.height = height;
                            const ctx = canvas.getContext('2d');
                            if (!ctx) throw new Error('Canvas is not available in this browser.');
                            if (format !== 'image/png') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0,0,width,height); }

                            if (fit === 'stretch') {
                                ctx.drawImage(img,0,0,width,height);
                            } else {
                                const scale = fit === 'cover' ? Math.max(width/img.width,height/img.height) : Math.min(width/img.width,height/img.height);
                                const drawW = img.width * scale, drawH = img.height * scale;
                                ctx.drawImage(img,(width-drawW)/2,(height-drawH)/2,drawW,drawH);
                            }

                            const encode = q => new Promise(resolve => canvas.toBlob(resolve,format,q));
                            const targetBytes = targetMB * 1024 * 1024;
                            let blob = await encode(quality);
                            if (!blob) throw new Error('This image format could not be created.');
                            if (format !== 'image/png' && blob.size > targetBytes) {
                                let low = 0.25, high = quality, best = null;
                                for (let n=0;n<7;n++) {
                                    const mid = (low+high)/2;
                                    const candidate = await encode(mid);
                                    if (!candidate) break;
                                    if (candidate.size <= targetBytes) { best = candidate; low = mid; }
                                    else high = mid;
                                }
                                if (best) blob = best;
                            }

                            if (resizedUrl) URL.revokeObjectURL(resizedUrl);
                            resizedUrl = URL.createObjectURL(blob);
                            const link = document.createElement('a');
                            link.href = resizedUrl;
                            const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
                            link.download = 'smarttoolshub-' + width + 'x' + height + '.' + ext;
                            link.textContent = 'Download Resized Image';
                            link.className = 'action-btn';
                            const preview = document.createElement('img');
                            preview.src = resizedUrl;
                            preview.alt = 'Resized image preview';
                            preview.style.cssText = 'display:block;max-width:100%;height:auto;margin:14px auto;border-radius:10px;';
                            const info = document.createElement('p');
                            info.textContent = 'Finished: ' + width + ' × ' + height + ' px · ' + (blob.size/1024/1024).toFixed(2) + ' MB · ' + ext.toUpperCase() + (blob.size > targetBytes ? ' (target size not reached; try lower quality or smaller dimensions)' : '');
                            result.replaceChildren(info,preview,link);
                        } catch (err) { result.textContent = err.message || 'Unable to resize this image.'; }
                        finally { URL.revokeObjectURL(sourceUrl); }
                    };
                    img.onerror = () => { URL.revokeObjectURL(sourceUrl); result.textContent = 'Unable to open this image. Try a JPG, PNG or WebP file.'; };
                    img.src = sourceUrl;
                } catch (err) { result.textContent = err.message || 'Unable to process this image.'; }
            };
        }


        // SOCIAL MEDIA IMAGE SIZE GUIDE
        // =====================================

        if (tool === 'thumbnail') {
            showTool('Social Media Image Size Guide', `
                <p class="field-help">Find recommended image dimensions for popular social platforms. Select a platform or search by image type. These are general recommendations; platform specifications may change.</p>
                <label class="field-label" for="sizeGuidePlatform">Platform</label>
                <select id="sizeGuidePlatform" class="field-input">
                    <option value="all">All Platforms</option>
                    <option value="YouTube">YouTube</option>
                    <option value="Instagram">Instagram</option>
                    <option value="Facebook">Facebook</option>
                    <option value="TikTok">TikTok</option>
                    <option value="X">X (Twitter)</option>
                    <option value="Pinterest">Pinterest</option>
                    <option value="LinkedIn">LinkedIn</option>
                    <option value="Snapchat">Snapchat</option>
                    <option value="Telegram">Telegram</option>
                    <option value="Threads">Threads</option>
                </select>
                <label class="field-label" for="sizeGuideSearch">Search image type</label>
                <input id="sizeGuideSearch" class="field-input" type="search" placeholder="e.g. thumbnail, story, banner">
                <div id="sizeGuideCount" class="field-help" aria-live="polite"></div>
                <div id="sizeGuideResults" class="result" style="display:grid;gap:12px;"></div>
                <p class="field-help">Tip: Use the Image Resizer tool to resize your image to any of these dimensions. File-size limits and accepted formats can vary by platform, account type and upload method.</p>
            `);

            const sizeGuideData = [
                ['YouTube','Thumbnail','1280 × 720 px','16:9','JPG, PNG'],
                ['YouTube','Shorts Cover','1080 × 1920 px','9:16','JPG, PNG'],
                ['YouTube','Channel Banner','2560 × 1440 px','16:9','JPG, PNG'],
                ['YouTube','Profile Picture','800 × 800 px','1:1','JPG, PNG'],
                ['Instagram','Square Feed Post','1080 × 1080 px','1:1','JPG, PNG'],
                ['Instagram','Portrait Feed Post','1080 × 1350 px','4:5','JPG, PNG'],
                ['Instagram','Landscape Feed Post','1080 × 566 px','1.91:1','JPG, PNG'],
                ['Instagram','Story / Reel Cover','1080 × 1920 px','9:16','JPG, PNG'],
                ['Facebook','Feed Image','1200 × 630 px','1.91:1','JPG, PNG'],
                ['Facebook','Square Post','1080 × 1080 px','1:1','JPG, PNG'],
                ['Facebook','Cover Photo','851 × 315 px','2.7:1','JPG, PNG'],
                ['Facebook','Story','1080 × 1920 px','9:16','JPG, PNG'],
                ['TikTok','Video Cover / Vertical Post','1080 × 1920 px','9:16','JPG, PNG'],
                ['X','Post Image','1200 × 675 px','16:9','JPG, PNG'],
                ['X','Profile Header','1500 × 500 px','3:1','JPG, PNG'],
                ['Pinterest','Standard Pin','1000 × 1500 px','2:3','JPG, PNG'],
                ['LinkedIn','Square Post','1200 × 1200 px','1:1','JPG, PNG'],
                ['LinkedIn','Landscape Post','1200 × 627 px','1.91:1','JPG, PNG'],
                ['LinkedIn','Personal Banner','1584 × 396 px','4:1','JPG, PNG'],
                ['Snapchat','Story','1080 × 1920 px','9:16','JPG, PNG'],
                ['Telegram','Square Image','1280 × 1280 px','1:1','JPG, PNG'],
                ['Threads','Square Post','1080 × 1080 px','1:1','JPG, PNG']
            ];

            const platformFilter = document.getElementById('sizeGuidePlatform');
            const searchInput = document.getElementById('sizeGuideSearch');
            const resultsBox = document.getElementById('sizeGuideResults');
            const countLabel = document.getElementById('sizeGuideCount');

            function renderSizeGuide() {
                const platform = platformFilter.value;
                const query = searchInput.value.trim().toLowerCase();
                const filtered = sizeGuideData.filter(item =>
                    (platform === 'all' || item[0] === platform) &&
                    item.join(' ').toLowerCase().includes(query)
                );
                countLabel.textContent = filtered.length + ' recommended size' + (filtered.length === 1 ? '' : 's') + ' found.';
                resultsBox.replaceChildren();
                if (!filtered.length) {
                    resultsBox.textContent = 'No matching sizes found. Try another search.';
                    return;
                }
                filtered.forEach(item => {
                    const card = document.createElement('div');
                    card.style.cssText = 'border:1px solid rgba(128,128,128,.28);border-radius:12px;padding:12px;';
                    const heading = document.createElement('strong');
                    heading.textContent = item[0] + ' — ' + item[1];
                    const detail = document.createElement('p');
                    detail.style.margin = '8px 0';
                    detail.textContent = item[2] + ' · Ratio: ' + item[3] + ' · Formats: ' + item[4];
                    const copy = document.createElement('button');
                    copy.type = 'button';
                    copy.className = 'action-btn';
                    copy.textContent = 'Copy Dimensions';
                    copy.addEventListener('click', async () => {
                        try {
                            await navigator.clipboard.writeText(item[2]);
                            copy.textContent = 'Copied!';
                        } catch (err) {
                            copy.textContent = 'Copy unavailable';
                        }
                    });
                    card.append(heading,detail,copy);
                    resultsBox.append(card);
                });
            }
            platformFilter.addEventListener('change',renderSizeGuide);
            searchInput.addEventListener('input',renderSizeGuide);
            renderSizeGuide();
        }


    });

});


// =====================================
// END OF SMARTTOOLSHUB SCRIPT
// =====================================


// =====================================
// AI DESIGN STUDIO — TEMPLATE BETA
// AI artwork is generated by the secure server endpoint; text layouts are rendered in the browser.
// =====================================
document.querySelectorAll('[data-tool="designstudio"]').forEach(button => {
    button.addEventListener('click', () => {
        showTool('AI Design Studio — Beta', `
            <p class="studio-note">Generate a background from a text prompt, or use your own uploaded image / selected video frame. Then choose from three editable text layouts.</p>
            <label class="field-label" for="studioTemplateSelect">Quick start template</label>
            <div class="studio-two">
                <select id="studioTemplateSelect" aria-label="Choose a design template">
                    <option value="">Choose a template</option>
                    <option value="youtube">YouTube Thumbnail — 1280 × 720</option>
                    <option value="instagram">Instagram Post — 1080 × 1080</option>
                    <option value="story">Instagram Story — 1080 × 1920</option>
                    <option value="tiktok">TikTok Cover — 1080 × 1920</option>
                    <option value="facebook">Facebook Post — 1200 × 630</option>
                    <option value="pinterest">Pinterest Pin — 1000 × 1500</option>
                    <option value="linkedin">LinkedIn Post — 1200 × 1200</option>
                    <option value="shorts">YouTube Shorts Cover — 1080 × 1920</option>
                    <option value="whatsapp">WhatsApp Status — 1080 × 1920</option>
                    <option value="facebookstory">Facebook Story — 1080 × 1920</option>
                    <option value="snapchat">Snapchat Story — 1080 × 1920</option>
                    <option value="threads">Threads Post — 1080 × 1080</option>
                </select>
                <button class="action-btn" id="studioApplyTemplate" type="button">Apply template</button>
            </div>
            <small class="field-hint">Templates apply editable layout presets only. They do not generate AI artwork or use AI quota. You can customize everything afterwards.</small>
            <label class="field-label" for="studioPlatform">Platform / format</label>
            <select id="studioPlatform">
                <optgroup label="YouTube">
                <option value="youtube">YouTube Video Thumbnail (1280 × 720)</option>
                <option value="shorts">YouTube Shorts Cover (1080 × 1920)</option>
            </optgroup>
            <optgroup label="Instagram">
                <option value="instagram">Instagram Feed Post (1080 × 1080)</option>
                <option value="story">Instagram Story / Reel Cover (1080 × 1920)</option>
            </optgroup>
            <optgroup label="TikTok">
                <option value="tiktok">TikTok Video Cover (1080 × 1920)</option>
                <option value="snapchat">Snapchat Story (1080 × 1920)</option>
            </optgroup>
            <optgroup label="X / Twitter">
                <option value="xpost">X Post Image (1200 × 675)</option>
                <option value="xheader">X Profile Header (1500 × 500)</option>
            </optgroup>
            <optgroup label="Other platforms">
                <option value="facebook">Facebook Post (1200 × 630)</option>
                <option value="facebookstory">Facebook Story (1080 × 1920)</option>
                <option value="whatsapp">WhatsApp Status (1080 × 1920)</option>
                <option value="threads">Threads Post (1080 × 1080)</option>
                <option value="pinterest">Pinterest Pin (1000 × 1500)</option>
                <option value="linkedin">LinkedIn Post (1200 × 1200)</option>
                <option value="telegram">Telegram Post (1280 × 720)</option>
            </optgroup>
            <option value="custom">Custom Size</option>
            </select>
            <div id="studioCustomSizeFields" class="studio-two" hidden>
                <div><label class="field-label" for="studioCustomWidth">Custom width (320–3000 px)</label><input id="studioCustomWidth" type="number" min="320" max="3000" step="1" value="1280"></div>
                <div><label class="field-label" for="studioCustomHeight">Custom height (320–3000 px)</label><input id="studioCustomHeight" type="number" min="320" max="3000" step="1" value="720"></div>
            </div>
            <small id="studioCustomSizeHint" class="field-hint" hidden>Enter your own canvas dimensions. These are used for all three downloadable previews.</small>
            <label class="field-label" for="studioPrompt">Describe your design</label>
            <textarea id="studioPrompt" placeholder="Example: A dramatic travel video about the beautiful mountains of Pakistan"></textarea>
            <button class="action-btn" id="studioCopyPrompt" type="button">Copy Design Prompt</button>
            <label class="field-label" for="studioImage">Upload an image (optional)</label>
            <input id="studioImage" type="file" accept="image/*">
            <label class="field-label" for="studioLogo">Upload your logo (optional, PNG recommended)</label>
            <input id="studioLogo" type="file" accept="image/*">
            <label class="field-label" for="studioSticker">Add a sticker</label>
            <select id="studioSticker">
                <option value="none">No sticker</option>
                <option value="⭐">Star ⭐</option>
                <option value="🔥">Fire 🔥</option>
                <option value="❤️">Heart ❤️</option>
                <option value="✨">Sparkles ✨</option>
                <option value="▶️">Play ▶️</option>
                <option value="👍">Like 👍</option>
                <option value="🎯">Target 🎯</option>
                <option value="💡">Idea 💡</option>
            </select>
            <label class="field-label" for="studioStickerSize">Sticker size</label>
            <input id="studioStickerSize" type="range" min="50" max="180" value="100">
            <label class="field-label" for="studioStickerRotation">Sticker rotation</label>
            <input id="studioStickerRotation" type="range" min="0" max="360" value="0">
            <small class="field-hint">After generating, drag the sticker on the preview to move it.</small>
            <label class="field-label" for="studioLogoPosition">Logo position</label>
            <select id="studioLogoPosition">
                <option value="top-right">Top right</option>
                <option value="top-left">Top left</option>
                <option value="bottom-right">Bottom right</option>
                <option value="bottom-left">Bottom left</option>
            </select>
            <label class="field-label" for="studioLogoSize">Logo size</label>
            <input id="studioLogoSize" type="range" min="50" max="180" value="100">
            <small class="field-hint">After generating, drag your logo directly on the preview to move it.</small>
            <label class="field-label" for="studioVideo">Or upload a video (optional, max 60 MB)</label>
            <input id="studioVideo" type="file" accept="video/*">
            <div id="studioFrames" class="studio-frames"></div>
            <label class="field-label" for="studioHeadline">Main headline</label>
            <input id="studioHeadline" type="text" maxlength="90" placeholder="Your main title">
            <label class="field-label" for="studioExtraText">Additional text layer (optional)</label>
            <input id="studioExtraText" type="text" maxlength="80" placeholder="Add another line of text">
            <div class="studio-two">
                <div><label class="field-label" for="studioExtraColor">Extra text color</label><input id="studioExtraColor" type="color" value="#ffffff"></div>
                <div><label class="field-label" for="studioExtraSize">Extra text size</label><input id="studioExtraSize" type="range" min="50" max="150" value="85"></div>
            </div>
            <small class="field-hint">After generating, drag the extra text directly on the preview to move it.</small>
            <label class="field-label" for="studioActiveLayer">Select layer</label>
            <select id="studioActiveLayer">
                <option value="logo">Logo</option>
                <option value="sticker">Sticker</option>
                <option value="extra">Additional text</option>
            </select>
            <div class="studio-two">
                <button type="button" class="action-btn" id="studioLayerForward">Bring forward ↑</button>
                <button type="button" class="action-btn" id="studioLayerBackward">Send backward ↓</button>
            </div>
            <label class="field-label" for="studioSub">Subtitle (optional)</label>
            <input id="studioSub" type="text" maxlength="120" placeholder="Supporting text">
            <label class="field-label" for="studioTextPosition">Headline position</label>
            <select id="studioTextPosition">
                <option value="auto">Automatic (recommended)</option>
                <option value="top">Top</option>
                <option value="middle">Middle</option>
                <option value="bottom">Bottom</option>
            </select>
            <label class="field-label" for="studioTextSize">Headline size</label>
            <input id="studioTextSize" type="range" min="70" max="140" value="100">
            <label class="field-label" for="studioSubtitlePosition">Subtitle position</label>
            <select id="studioSubtitlePosition">
                <option value="below">Below headline</option>
                <option value="top">Top</option>
                <option value="bottom">Bottom</option>
            </select>
            <label class="field-label" for="studioSubtitleSize">Subtitle size</label>
            <input id="studioSubtitleSize" type="range" min="60" max="150" value="100">
            <label class="field-label" for="studioSubtitleColor">Subtitle color</label>
            <input id="studioSubtitleColor" type="color" value="#ffffff">
            <label class="field-label" for="studioLineSpacing">Headline line spacing</label>
            <input id="studioLineSpacing" type="range" min="90" max="150" value="116">
            <div class="studio-two">
                <label><input id="studioShadow" type="checkbox" checked> Text shadow</label>
                <label><input id="studioOutline" type="checkbox"> Text outline</label>
            </div>
            <label class="field-label" for="studioTextPanel">Headline background</label>
            <select id="studioTextPanel">
                <option value="none">No panel</option>
                <option value="banner">Solid banner</option>
                <option value="glass">Transparent panel</option>
                <option value="pill">Rounded label</option>
            </select>
            <label class="field-label" for="studioDecoration">Decorative shapes</label>
            <select id="studioDecoration">
                <option value="none">None</option>
                <option value="circle">Accent circles</option>
                <option value="spark">Spark shapes</option>
                <option value="frame">Corner frame</option>
            </select>
            <label class="field-label" for="studioFont">Text font style</label>
            <select id="studioFont">
                <option value="modern">Modern</option>
                <option value="bold">Bold</option>
                <option value="elegant">Elegant</option>
                <option value="urdu">Urdu / Arabic</option>
            </select>
            <label class="field-label" for="studioStyle">Design style</label>
            <select id="studioStyle">
                <option value="professional">Professional</option>
                <option value="cinematic">Cinematic</option>
                <option value="creative">Creative & bold</option>
            </select>
            <div class="studio-two">
                <div><label class="field-label" for="studioBg">Background</label><input id="studioBg" type="color" value="#172554"></div>
                <div><label class="field-label" for="studioColor">Text color</label><input id="studioColor" type="color" value="#ffffff"></div>
            </div>
            <label class="field-label" for="studioDirection">Text direction</label>
            <select id="studioDirection"><option value="ltr">English / Left to right</option><option value="rtl">Urdu / Right to left</option></select>
            <label class="field-label" for="studioProjectName">Project name</label>
            <input id="studioProjectName" type="text" maxlength="50" placeholder="My YouTube thumbnail">
            <div class="studio-two">
                <button class="action-btn" id="studioSaveProject" type="button">Save named project</button>
                <button class="action-btn" id="studioLoadProject" type="button">Open selected project</button>
            </div>
            <div class="studio-two">
                <select id="studioProjectList" aria-label="Saved projects"><option value="">Choose a saved project</option></select>
                <button class="action-btn" id="studioDeleteProject" type="button">Delete project</button>
            </div>
            <div class="studio-two">
                <button class="action-btn" id="studioRenameProject" type="button">Rename selected</button>
                <button class="action-btn" id="studioDuplicateProject" type="button">Duplicate selected</button>
            </div>
            <div class="studio-two">
                <button class="action-btn" id="studioExportProject" type="button">Export selected project JSON</button>
                <button class="action-btn" id="studioImportProjectButton" type="button">Import project JSON</button>
            </div>
            <input id="studioImportProjectFile" type="file" accept=".json,application/json,text/json,*/*" hidden>

            <div class="studio-two">
                <button class="action-btn" id="studioRestoreDraft" type="button">Restore saved project</button>
                <button class="action-btn" id="studioClearDraft" type="button">Clear saved project</button>
            </div>
            <div id="studioDraftStatus" class="field-hint" aria-live="polite">Your settings are saved automatically on this device.</div>
            <button class="action-btn" id="studioGenerate" type="button">Generate 3 design previews</button>
            <div id="studioStatus" class="result" aria-live="polite"></div>
            <div id="studioPreviews" class="studio-previews"></div>
        `);

        const platform = document.getElementById('studioPlatform');
        const customSizeFields = document.getElementById('studioCustomSizeFields');
        const customSizeHint = document.getElementById('studioCustomSizeHint');
        const updateCustomSizeVisibility = () => {
            const visible = platform.value === 'custom';
            customSizeFields.hidden = !visible;
            customSizeHint.hidden = !visible;
        };
        platform.addEventListener('change', updateCustomSizeVisibility);
        updateCustomSizeVisibility();
        const prompt = document.getElementById('studioPrompt');
        const imageInput = document.getElementById('studioImage');
        const logoInput = document.getElementById('studioLogo');
        const stickerInput = document.getElementById('studioSticker');
        const logoPositionInput = document.getElementById('studioLogoPosition');
        const videoInput = document.getElementById('studioVideo');
        const frames = document.getElementById('studioFrames');
        const previews = document.getElementById('studioPreviews');
        const status = document.getElementById('studioStatus');
        const copyPromptButton = document.getElementById('studioCopyPrompt');
        copyPromptButton.addEventListener('click', async () => {
            const promptText = prompt.value.trim();
            if (!promptText) {
                status.textContent = 'Please enter a design prompt before copying.';
                prompt.focus();
                return;
            }
            try {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    await navigator.clipboard.writeText(promptText);
                } else {
                    prompt.focus();
                    prompt.select();
                    const copied = document.execCommand('copy');
                    if (!copied) throw new Error('Copy command was not accepted.');
                }
                status.textContent = 'Design prompt copied. You can paste it wherever you need.';
            } catch (error) {
                status.textContent = 'Could not copy automatically. Please select the prompt text and copy it manually.';
                prompt.focus();
                prompt.select();
            }
        });
        let mediaImage = null;
        let logoImage = null;
        let videoUrl = null;

        // Local draft recovery: settings and small uploaded images stay on this device.
        const draftKey = 'smarttoolshub-designstudio-draft-v1';
        const draftStatus = document.getElementById('studioDraftStatus');
        const draftFields = [
            'studioPlatform','studioCustomWidth','studioCustomHeight','studioPrompt','studioSticker','studioStickerSize',
            'studioStickerRotation','studioLogoPosition','studioLogoSize',
            'studioHeadline','studioExtraText','studioExtraColor','studioExtraSize',
            'studioActiveLayer','studioSub','studioTextPosition','studioTextSize',
            'studioSubtitlePosition','studioSubtitleSize','studioSubtitleColor',
            'studioLineSpacing','studioShadow','studioOutline','studioTextPanel',
            'studioDecoration','studioFont','studioStyle','studioBg','studioColor',
            'studioDirection'
        ];
        let draftTimer = null;
        let draftMediaData = null;
        let draftLogoData = null;
        const readFileAsDataURL = file => new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
        const saveStudioDraft = () => {
            clearTimeout(draftTimer);
            draftTimer = setTimeout(() => {
                try {
                    const fields = {};
                    draftFields.forEach(id => {
                        const el = document.getElementById(id);
                        if (el) fields[id] = el.type === 'checkbox' ? el.checked : el.value;
                    });
                    localStorage.setItem(draftKey, JSON.stringify({
                        fields, media: draftMediaData, logo: draftLogoData,
                        savedAt: new Date().toISOString()
                    }));
                    draftStatus.textContent = 'Draft auto-saved on this device.';
                } catch (error) {
                    draftStatus.textContent = 'Settings could not be saved. Device storage may be full.';
                }
            }, 350);
        };
        const studioTemplates = {
            youtube: { platform:'youtube', headline:'YOUR BIG TITLE', sub:'Watch now', textPosition:'middle', subtitlePosition:'bottom', textSize:112, subtitleSize:92, lineSpacing:108, style:'cinematic', font:'bold', panel:'banner', decoration:'frame', bg:'#172554', color:'#ffffff', direction:'ltr' },
            instagram: { platform:'instagram', headline:'YOUR CREATIVE IDEA', sub:'A moment worth sharing', textPosition:'bottom', subtitlePosition:'below', textSize:96, subtitleSize:82, lineSpacing:116, style:'creative', font:'modern', panel:'glass', decoration:'circle', bg:'#6d28d9', color:'#ffffff', direction:'ltr' },
            story: { platform:'story', headline:'YOUR STORY', sub:'Add your message here', textPosition:'middle', subtitlePosition:'below', textSize:104, subtitleSize:88, lineSpacing:112, style:'creative', font:'bold', panel:'glass', decoration:'spark', bg:'#7c3aed', color:'#ffffff', direction:'ltr' },
            tiktok: { platform:'tiktok', headline:'WATCH THIS!', sub:'Follow for more', textPosition:'middle', subtitlePosition:'bottom', textSize:112, subtitleSize:90, lineSpacing:108, style:'creative', font:'bold', panel:'pill', decoration:'spark', bg:'#111827', color:'#ffffff', direction:'ltr' },
            facebook: { platform:'facebook', headline:'YOUR UPDATE', sub:'Share the details', textPosition:'middle', subtitlePosition:'bottom', textSize:100, subtitleSize:86, lineSpacing:116, style:'professional', font:'modern', panel:'banner', decoration:'circle', bg:'#1e40af', color:'#ffffff', direction:'ltr' },
            pinterest: { platform:'pinterest', headline:'IDEAS TO INSPIRE', sub:'Save this for later', textPosition:'top', subtitlePosition:'bottom', textSize:100, subtitleSize:84, lineSpacing:112, style:'creative', font:'elegant', panel:'glass', decoration:'frame', bg:'#9f1239', color:'#ffffff', direction:'ltr' },
            linkedin: { platform:'linkedin', headline:'YOUR PROFESSIONAL INSIGHT', sub:'A clear idea. A useful takeaway.', textPosition:'middle', subtitlePosition:'below', textSize:94, subtitleSize:80, lineSpacing:116, style:'professional', font:'modern', panel:'none', decoration:'frame', bg:'#164e63', color:'#ffffff', direction:'ltr' },
            shorts: { platform:'shorts', headline:'SHORTS TITLE', sub:'Watch the full video', textPosition:'middle', subtitlePosition:'bottom', textSize:108, subtitleSize:88, lineSpacing:108, style:'cinematic', font:'bold', panel:'banner', decoration:'spark', bg:'#172554', color:'#ffffff', direction:'ltr' },
            whatsapp: { platform:'whatsapp', headline:'YOUR STATUS', sub:'A message to share', textPosition:'middle', subtitlePosition:'below', textSize:104, subtitleSize:88, lineSpacing:112, style:'creative', font:'bold', panel:'glass', decoration:'circle', bg:'#14532d', color:'#ffffff', direction:'ltr' },
            facebookstory: { platform:'facebookstory', headline:'YOUR STORY', sub:'Share your update', textPosition:'middle', subtitlePosition:'bottom', textSize:104, subtitleSize:88, lineSpacing:112, style:'creative', font:'bold', panel:'glass', decoration:'spark', bg:'#1d4ed8', color:'#ffffff', direction:'ltr' },
            snapchat: { platform:'snapchat', headline:'SNAP STORY', sub:'Add your caption', textPosition:'middle', subtitlePosition:'bottom', textSize:108, subtitleSize:88, lineSpacing:110, style:'creative', font:'bold', panel:'pill', decoration:'spark', bg:'#facc15', color:'#111827', direction:'ltr' },
            threads: { platform:'threads', headline:'YOUR THOUGHT', sub:'Start a conversation', textPosition:'middle', subtitlePosition:'below', textSize:96, subtitleSize:82, lineSpacing:116, style:'professional', font:'modern', panel:'glass', decoration:'circle', bg:'#18181b', color:'#ffffff', direction:'ltr' }
        };
        document.getElementById('studioApplyTemplate').onclick = () => {
            const key = document.getElementById('studioTemplateSelect').value;
            const preset = studioTemplates[key];
            if (!preset) {
                draftStatus.textContent = 'Please choose a template first.';
                return;
            }
            const fields = {
                studioPlatform:preset.platform, studioTextPosition:preset.textPosition,
                studioSubtitlePosition:preset.subtitlePosition, studioTextSize:preset.textSize,
                studioSubtitleSize:preset.subtitleSize, studioLineSpacing:preset.lineSpacing,
                studioStyle:preset.style, studioFont:preset.font, studioTextPanel:preset.panel,
                studioDecoration:preset.decoration, studioBg:preset.bg, studioColor:preset.color,
                studioSubtitleColor:preset.color, studioDirection:preset.direction
            };
            Object.entries(fields).forEach(([id,value]) => {
                const el = document.getElementById(id);
                if (el) el.value = String(value);
            });
            const headline = document.getElementById('studioHeadline');
            const subtitle = document.getElementById('studioSub');
            if (!headline.value.trim() || /^(YOUR |SHORTS TITLE)/i.test(headline.value.trim())) headline.value = preset.headline;
            if (!subtitle.value.trim() || /^(Watch now|Add your message here|Follow for more|Share the details|Save this for later|A clear idea|Watch the full video)/i.test(subtitle.value.trim())) subtitle.value = preset.sub;
            saveStudioDraft();
            draftStatus.textContent = 'Template applied. Customize the text and design, then generate your previews.';
        };

        const loadDraftImage = dataUrl => new Promise((resolve, reject) => {
            if (!dataUrl) return resolve(null);
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = dataUrl;
        });
        const restoreStudioDraft = async () => {
            try {
                const raw = localStorage.getItem(draftKey);
                if (!raw) {
                    draftStatus.textContent = 'No saved project was found on this device.';
                    return;
                }
                const draft = JSON.parse(raw);
                Object.entries(draft.fields || {}).forEach(([id,value]) => {
                    const el = document.getElementById(id);
                    if (!el) return;
                    if (el.type === 'checkbox') el.checked = Boolean(value);
                    else el.value = value;
                });
                updateCustomSizeVisibility();
                if (draft.media) {
                    mediaImage = await loadDraftImage(draft.media);
                    draftMediaData = draft.media;
                }
                if (draft.logo) {
                    logoImage = await loadDraftImage(draft.logo);
                    draftLogoData = draft.logo;
                }
                draftStatus.textContent = 'Saved project restored. Generate previews to continue editing.';
                status.textContent = 'Your saved settings and available images have been restored.';
            } catch (error) {
                draftStatus.textContent = 'The saved project could not be restored. You can clear it and start again.';
            }
        };
        const projectsKey = 'smarttoolshub-designstudio-projects-v1';
        const collectProject = () => {
            const fields = {};
            draftFields.forEach(id => {
                const el = document.getElementById(id);
                if (el) fields[id] = el.type === 'checkbox' ? el.checked : el.value;
            });
            return { fields, media: draftMediaData, logo: draftLogoData, updatedAt: new Date().toISOString() };
        };
        const readProjects = () => {
            try {
                const value = JSON.parse(localStorage.getItem(projectsKey) || '[]');
                return Array.isArray(value) ? value : [];
            } catch (error) { return []; }
        };
        const refreshProjectList = selectedId => {
            const list = document.getElementById('studioProjectList');
            const projects = readProjects();
            list.replaceChildren(new Option('Choose a saved project',''));
            projects.forEach(project => {
                const option = new Option(project.name, project.id);
                list.appendChild(option);
            });
            if (selectedId) list.value = selectedId;
        };
        const applyProject = async project => {
            Object.entries(project.fields || {}).forEach(([id,value]) => {
                const el = document.getElementById(id);
                if (!el || el.type === 'file') return;
                if (el.type === 'checkbox') el.checked = Boolean(value);
                else el.value = value;
            });
            updateCustomSizeVisibility();
            draftMediaData = project.media || null;
            draftLogoData = project.logo || null;
            try { mediaImage = await loadDraftImage(draftMediaData); }
            catch (error) { mediaImage = null; draftStatus.textContent = 'Project settings restored, but its saved image could not be loaded. Please upload that image again.'; }
            try { logoImage = await loadDraftImage(draftLogoData); }
            catch (error) { logoImage = null; draftStatus.textContent = 'Project settings restored, but its saved logo could not be loaded. Please upload that logo again.'; }
            saveStudioDraft();
            draftStatus.textContent = 'Project "' + project.name + '" opened. Generate previews to continue.';
            status.textContent = 'Project settings and saved images restored.';
        };
        document.getElementById('studioSaveProject').onclick = () => {
            const name = document.getElementById('studioProjectName').value.trim();
            if (!name) { draftStatus.textContent = 'Please enter a project name first.'; return; }
            try {
                const projects = readProjects();
                const id = 'p-' + Date.now();
                const project = { id, name, ...collectProject() };
                projects.unshift(project);
                localStorage.setItem(projectsKey, JSON.stringify(projects.slice(0,10)));
                refreshProjectList(id);
                draftStatus.textContent = 'Project saved on this device. Up to 10 named projects are kept.';
            } catch (error) {
                draftStatus.textContent = 'Project could not be saved. Try a smaller image or clear older projects.';
            }
        };
        document.getElementById('studioLoadProject').onclick = async () => {
            const id = document.getElementById('studioProjectList').value;
            const project = readProjects().find(item => item.id === id);
            if (!project) { draftStatus.textContent = 'Choose a saved project first.'; return; }
            try {
                await applyProject(project);
                document.getElementById('studioProjectName').value = project.name;
            } catch (error) {
                draftStatus.textContent = 'This project could not be opened.';
            }
        };
        document.getElementById('studioDeleteProject').onclick = () => {
            const id = document.getElementById('studioProjectList').value;
            if (!id) { draftStatus.textContent = 'Choose a project to delete.'; return; }
            const projects = readProjects().filter(item => item.id !== id);
            localStorage.setItem(projectsKey, JSON.stringify(projects));
            refreshProjectList();
            draftStatus.textContent = 'Selected project deleted from this device.';
        };
        document.getElementById('studioRenameProject').onclick = () => {
            const id = document.getElementById('studioProjectList').value;
            if (!id) { draftStatus.textContent = 'Choose a project to rename first.'; return; }
            const projects = readProjects();
            const project = projects.find(item => item.id === id);
            if (!project) { draftStatus.textContent = 'Selected project was not found.'; return; }
            const proposed = window.prompt('Enter a new project name:', project.name || '');
            if (proposed === null) return;
            const name = proposed.trim().slice(0, 50);
            if (!name) { draftStatus.textContent = 'Project name cannot be empty.'; return; }
            project.name = name;
            try {
                localStorage.setItem(projectsKey, JSON.stringify(projects));
                refreshProjectList(id);
                document.getElementById('studioProjectName').value = name;
                draftStatus.textContent = 'Project renamed successfully.';
            } catch (error) {
                draftStatus.textContent = 'Rename failed. Device storage may be full.';
            }
        };
        document.getElementById('studioDuplicateProject').onclick = () => {
            const id = document.getElementById('studioProjectList').value;
            const source = readProjects().find(item => item.id === id);
            if (!source) { draftStatus.textContent = 'Choose a project to duplicate first.'; return; }
            const projects = readProjects();
            if (projects.length >= 10) {
                projects.pop();
            }
            const copy = {
                ...source,
                id: 'p-' + Date.now() + '-' + Math.random().toString(36).slice(2,7),
                name: (source.name || 'Project') + ' Copy',
                updatedAt: new Date().toISOString()
            };
            projects.unshift(copy);
            try {
                localStorage.setItem(projectsKey, JSON.stringify(projects.slice(0,10)));
                refreshProjectList(copy.id);
                document.getElementById('studioProjectName').value = copy.name;
                draftStatus.textContent = 'Project duplicated. You can edit the copy independently.';
            } catch (error) {
                draftStatus.textContent = 'Duplicate failed. Device storage may be full.';
            }
        };
        document.getElementById('studioExportProject').onclick = () => {
            const id = document.getElementById('studioProjectList').value;
            const project = readProjects().find(item => item.id === id);
            if (!project) { draftStatus.textContent = 'Choose a saved project to export first.'; return; }
            try {
                const payload = {
                    app: 'SmartToolsHub Design Studio',
                    formatVersion: 1,
                    exportedAt: new Date().toISOString(),
                    project: { name: project.name, fields: project.fields || {}, media: project.media || null, logo: project.logo || null }
                };
                const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = (project.name || 'design-project').replace(/[^a-z0-9_-]+/gi, '-').replace(/^-|-$/g, '') + '.json';
                document.body.appendChild(link);
                link.click();
                link.remove();
                setTimeout(() => URL.revokeObjectURL(url), 1000);
                draftStatus.textContent = 'Project JSON exported. Keep the file to import it on another device.';
            } catch (error) {
                draftStatus.textContent = 'Export failed. Please try again.';
            }
        };
        const importProjectInput = document.getElementById('studioImportProjectFile');
        document.getElementById('studioImportProjectButton').onclick = () => importProjectInput.click();
        importProjectInput.onchange = async () => {
            const file = importProjectInput.files && importProjectInput.files[0];
            if (!file) return;
            try {
                if (!/\.json$/i.test(file.name)) throw new Error('extension');
                if (file.size > 3 * 1024 * 1024) throw new Error('size');
                const jsonText = await new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = () => resolve(String(reader.result || ''));
                    reader.onerror = () => reject(new Error('read'));
                    reader.readAsText(file);
                });
                const payload = JSON.parse(jsonText);
                if (!payload || payload.app !== 'SmartToolsHub Design Studio' || payload.formatVersion !== 1 || !payload.project || typeof payload.project.fields !== 'object' || !payload.project.fields || Array.isArray(payload.project.fields)) throw new Error('format');
                const safeImage = value => value == null || (typeof value === 'string' && value.length <= 1100000 && /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(value));
                if (!safeImage(payload.project.media) || !safeImage(payload.project.logo)) throw new Error('image');
                const fields = {};
                draftFields.forEach(id => {
                    const value = payload.project.fields[id];
                    if (typeof value === 'string' || typeof value === 'boolean' || typeof value === 'number') fields[id] = value;
                });
                const name = String(payload.project.name || 'Imported project').trim().slice(0, 50) || 'Imported project';
                const projects = readProjects();
                const imported = {
                    id: 'p-' + Date.now() + '-' + Math.random().toString(36).slice(2,7),
                    name,
                    fields,
                    media: payload.project.media || null,
                    logo: payload.project.logo || null,
                    updatedAt: new Date().toISOString()
                };
                projects.unshift(imported);
                localStorage.setItem(projectsKey, JSON.stringify(projects.slice(0,10)));
                refreshProjectList(imported.id);
                document.getElementById('studioProjectName').value = imported.name;
                await applyProject(imported);
                draftStatus.textContent = 'Project imported and opened. It is now saved on this device.';
            } catch (error) {
                draftStatus.textContent = error.message === 'size'
                    ? 'This JSON file is too large. Please use a file under 3 MB.'
                    : error.message === 'extension'
                        ? 'Please select a file whose name ends in .json.'
                        : error instanceof SyntaxError
                            ? 'The selected file is not valid JSON. Please export a fresh project file.'
                            : error.message === 'read'
                                ? 'The file could not be read. Please choose it again from Downloads.'
                                : 'Import failed. Check that this is a SmartToolsHub Design Studio export and that device storage has space.';
            } finally {
                importProjectInput.value = '';
            }
        };
        refreshProjectList();
        document.getElementById('studioRestoreDraft').onclick = restoreStudioDraft;
        document.getElementById('studioClearDraft').onclick = () => {
            localStorage.removeItem(draftKey);
            draftMediaData = null;
            draftLogoData = null;
            draftStatus.textContent = 'Saved project cleared from this device.';
        };
        draftFields.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.addEventListener('input', saveStudioDraft);
                el.addEventListener('change', saveStudioDraft);
            }
        });
        imageInput.addEventListener('change', async () => {
            const file = imageInput.files && imageInput.files[0];
            if (!file) return;
            if (file.size <= 700 * 1024) {
                try { draftMediaData = await readFileAsDataURL(file); saveStudioDraft(); }
                catch (error) { draftMediaData = null; }
            } else {
                draftMediaData = null;
                draftStatus.textContent = 'Settings will be saved, but this large image must be uploaded again after refresh.';
                saveStudioDraft();
            }
        });
        logoInput.addEventListener('change', async () => {
            const file = logoInput.files && logoInput.files[0];
            if (!file) return;
            if (file.size <= 700 * 1024) {
                try { draftLogoData = await readFileAsDataURL(file); saveStudioDraft(); }
                catch (error) { draftLogoData = null; }
            } else {
                draftLogoData = null;
                draftStatus.textContent = 'Settings will be saved, but this large logo must be uploaded again after refresh.';
                saveStudioDraft();
            }
        });
        saveStudioDraft();

        logoInput.onchange = () => {
            const file = logoInput.files[0];
            if (!file) { logoImage = null; return; }
            if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
                status.textContent = 'Please choose an image logo under 5 MB.';
                logoInput.value = '';
                logoImage = null;
                return;
            }
            const url = URL.createObjectURL(file);
            const img = new Image();
            img.onload = () => {
                logoImage = img;
                status.textContent = 'Logo ready. It will be added to all three designs.';
                URL.revokeObjectURL(url);
            };
            img.onerror = () => {
                status.textContent = 'Could not read that logo image.';
                URL.revokeObjectURL(url);
            };
            img.src = url;
        };

        const sizes = {
            youtube:[1280,720], shorts:[1080,1920], instagram:[1080,1080],
            story:[1080,1920], facebook:[1200,630], facebookstory:[1080,1920],
            whatsapp:[1080,1920], snapchat:[1080,1920], threads:[1080,1080],
            tiktok:[1080,1920], xpost:[1200,675], xheader:[1500,500],
            pinterest:[1000,1500], linkedin:[1200,1200], telegram:[1280,720]
        };

        imageInput.onchange = () => {
            const file = imageInput.files[0];
            if (!file) return;
            if (file.size > 12 * 1024 * 1024) { status.textContent = 'Please choose an image under 12 MB.'; imageInput.value=''; return; }
            const url = URL.createObjectURL(file);
            const img = new Image();
            img.onload = () => { mediaImage = img; status.textContent = 'Image ready. Generate your previews.'; URL.revokeObjectURL(url); };
            img.onerror = () => { status.textContent = 'Could not read that image.'; URL.revokeObjectURL(url); };
            img.src = url;
        };

        videoInput.onchange = () => {
            const file = videoInput.files[0];
            frames.replaceChildren();
            if (videoUrl) URL.revokeObjectURL(videoUrl);
            if (!file) return;
            if (file.size > 60 * 1024 * 1024) { status.textContent = 'Please choose a video under 60 MB.'; videoInput.value=''; return; }
            videoUrl = URL.createObjectURL(file);
            const video = document.createElement('video');
            video.src = videoUrl; video.muted = true; video.playsInline = true;
            video.onloadedmetadata = () => {
                const times = [0, Math.min(1, video.duration / 3), Math.min(2, Math.max(0, video.duration - 0.1))];
                times.forEach((time, index) => {
                    const b = document.createElement('button');
                    b.type = 'button'; b.className = 'studio-frame-btn'; b.textContent = 'Use video frame ' + (index + 1);
                    b.onclick = () => {
                        video.currentTime = time;
                        video.onseeked = () => {
                            const c = document.createElement('canvas'); c.width = video.videoWidth; c.height = video.videoHeight;
                            c.getContext('2d').drawImage(video,0,0,c.width,c.height);
                            const img = new Image();
                            img.onload = () => { mediaImage = img; status.textContent = 'Video frame selected. Generate your previews.'; };
                            img.src = c.toDataURL('image/jpeg',0.9);
                        };
                    };
                    frames.appendChild(b);
                });
            };
            video.onerror = () => { status.textContent = 'This video could not be opened in your browser.'; };
        };

        document.getElementById('studioGenerate').onclick = async () => {
            const promptText = prompt.value.trim();
            const headline = document.getElementById('studioHeadline').value.trim() || promptText.slice(0,70);
            const subtitle = document.getElementById('studioSub').value.trim();
            if (!mediaImage && !promptText) { status.textContent = 'Please enter a prompt or upload an image / select a video frame.'; return; }
            if (promptText.length > 1200) { status.textContent = 'Please keep your prompt under 1,200 characters.'; return; }

            const selected = platform.value;
            let w, h;
            if (selected === 'custom') {
                w = Number(document.getElementById('studioCustomWidth').value);
                h = Number(document.getElementById('studioCustomHeight').value);
                if (!Number.isInteger(w) || !Number.isInteger(h) || w<320 || h<320 || w>3000 || h>3000) {
                    status.textContent='Please enter whole-number dimensions between 320 and 3000 pixels.'; return;
                }
            } else [w,h] = sizes[selected];

            const generateButton = document.getElementById('studioGenerate');
            generateButton.disabled = true;
            generateButton.textContent = mediaImage ? 'Preparing your image…' : 'Generating AI artwork…';
            previews.replaceChildren();
            status.textContent = mediaImage ? 'Preparing your uploaded image / selected video frame…' : 'Creating your AI background. This may take a little while…';

            let response = null;
            try {
                let artwork;
                if (mediaImage) {
                    artwork = await createImageBitmap(mediaImage);
                } else {
                    response = await fetch('/api/generate', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ prompt: promptText })
                    });
                    const contentType = response.headers.get('Content-Type') || '';
                    if (!response.ok) {
                        let message = 'AI generation is temporarily unavailable. Please try again later.';
                        if (contentType.includes('application/json')) {
                            const data = await response.json();
                            message = data.message || data.error || message;
                        }
                        if (response.status === 429 || message === 'You have used your 10 free designs for today. Please come back tomorrow.') {
                            showTool('Daily free limit reached', `
                                <div class="result" role="status" style="margin:0 0 16px">
                                    <strong>Today's 10 free AI designs are used.</strong>
                                    <p>You can create AI designs again after the daily limit resets.</p>
                                    <p>Your other SmartToolsHub tools remain available. You can also use upload-based design editing without an AI generation request.</p>
                                </div>
                                <button class="action-btn" type="button" onclick="document.getElementById('modalClose').click()">Got it</button>
                            `);
                        } else {
                            status.textContent = message;
                        }
                        return;
                    }
                    if (!contentType.includes('image/')) throw new Error('The AI service returned an unexpected response.');
                    const imageBlob = await response.blob();
                    artwork = await createImageBitmap(imageBlob);
                }
                const text = headline || 'YOUR BIG IDEA';
                const rtl = document.getElementById('studioDirection').value === 'rtl';

                const textColor = document.getElementById('studioColor').value || '#ffffff';
                const bgColor = document.getElementById('studioBg').value || '#172554';
                const textPosition = document.getElementById('studioTextPosition').value;
                const textScale = Number(document.getElementById('studioTextSize').value || 100) / 100;
                const subtitlePosition = document.getElementById('studioSubtitlePosition').value;
                const subtitleScale = Number(document.getElementById('studioSubtitleSize').value || 100) / 100;
                const subtitleColor = document.getElementById('studioSubtitleColor').value || textColor;
                const lineSpacing = Number(document.getElementById('studioLineSpacing').value || 116) / 100;
                const useShadow = document.getElementById('studioShadow').checked;
                const useOutline = document.getElementById('studioOutline').checked;
                const textPanel = document.getElementById('studioTextPanel').value;
                const decoration = document.getElementById('studioDecoration').value;
                const selectedSticker = stickerInput.value;
                const logoPosition = logoPositionInput.value;
                const logoBitmap = logoImage ? await createImageBitmap(logoImage) : null;
                const fontChoice = document.getElementById('studioFont').value;
                const fontFamily = {
                    modern: 'Arial, sans-serif',
                    bold: 'Impact, Arial Black, sans-serif',
                    elegant: 'Georgia, serif',
                    urdu: '"Noto Naskh Arabic", "Noto Sans Arabic", Arial, sans-serif'
                }[fontChoice] || 'Arial, sans-serif';

                const concepts = [
                    { label:'Professional', mode:'professional', focalX:0.50, focalY:0.50 },
                    { label:'Cinematic', mode:'cinematic', focalX:0.58, focalY:0.42 },
                    { label:'Creative', mode:'creative', focalX:0.42, focalY:0.55 }
                ];

                concepts.forEach((concept,index) => {
                    const canvas = document.createElement('canvas');
                    canvas.width = w; canvas.height = h;
                    const ctx = canvas.getContext('2d');

                    // Give uploaded photos three visibly different art directions.
                    ctx.fillStyle = bgColor;
                    ctx.fillRect(0,0,w,h);
                    const scale = Math.max(w / artwork.width, h / artwork.height);
                    const dw = artwork.width * scale, dh = artwork.height * scale;
                    const offsetX = (w-dw) * concept.focalX;
                    const offsetY = (h-dh) * concept.focalY;
                    ctx.save();
                    if (concept.mode === 'professional') {
                        ctx.filter = 'saturate(.82) contrast(1.08) brightness(.88)';
                        ctx.drawImage(artwork, offsetX, offsetY, dw, dh);
                    } else if (concept.mode === 'cinematic') {
                        ctx.filter = 'saturate(1.28) contrast(1.22) brightness(.78)';
                        ctx.drawImage(artwork, offsetX - w*.035, offsetY - h*.035, dw*1.07, dh*1.07);
                        // Subtle cinematic letterbox bars.
                        ctx.filter = 'none';
                        ctx.fillStyle = 'rgba(0,0,0,.78)';
                        ctx.fillRect(0,0,w,h*.055);
                        ctx.fillRect(0,h*.945,w,h*.055);
                    } else {
                        // Creative split composition: large image crop plus a framed detail crop.
                        ctx.filter = 'saturate(1.48) contrast(1.16)';
                        ctx.drawImage(artwork, offsetX, offsetY, dw, dh);
                        ctx.filter = 'none';
                        ctx.fillStyle = 'rgba(9,15,38,.34)';
                        ctx.fillRect(0,0,w,h);
                        const insetW = w*.34, insetH = h*.34;
                        const insetX = w*.08, insetY = h*.09;
                        ctx.save();
                        ctx.beginPath();
                        ctx.roundRect(insetX,insetY,insetW,insetH,Math.max(12,w*.018));
                        ctx.clip();
                        const detailScale = Math.max(insetW/artwork.width,insetH/artwork.height)*1.65;
                        const detailW = artwork.width*detailScale, detailH = artwork.height*detailScale;
                        ctx.drawImage(artwork,(insetW-detailW)*.62,(insetH-detailH)*.38,detailW,detailH);
                        ctx.restore();
                        ctx.strokeStyle = '#ffffff';
                        ctx.lineWidth = Math.max(5,w*.006);
                        ctx.beginPath();
                        ctx.roundRect(insetX,insetY,insetW,insetH,Math.max(12,w*.018));
                        ctx.stroke();
                    }
                    ctx.restore();

                    const accent = index===0 ? '#62d8c4' : index===1 ? '#ffb347' : '#ff5c8a';
                    let titleFont = Math.max(24, Math.round(w*(index===2 ? .075 : .065) * textScale));
                    const subtitleFont = Math.max(16, Math.round(w*.026));
                    const alignRight = rtl || index===2;
                    const x = alignRight ? w*.92 : w*.08;
                    const textAlign = alignRight ? 'right' : 'left';
                    const titleWords = text.split(/\\s+/);
                    const lines = [];
                    let line = '';

                    ctx.save();
                    ctx.direction = rtl ? 'rtl' : 'ltr';
                    ctx.textAlign = textAlign;
                    ctx.textBaseline = 'alphabetic';

                    if (concept.mode === 'professional') {
                        // Clean editorial layout with a solid footer panel.
                        ctx.fillStyle = 'rgba(5,18,38,.82)';
                        ctx.fillRect(0,h*.57,w,h*.43);
                        ctx.fillStyle = accent;
                        ctx.fillRect(w*.08,h*.13,w*.16,Math.max(8,h*.012));
                    } else if (concept.mode === 'cinematic') {
                        // Full cinematic vignette and a lower title treatment.
                        const shade = ctx.createLinearGradient(0,h*.25,0,h);
                        shade.addColorStop(0,'rgba(0,0,0,0)');
                        shade.addColorStop(.48,'rgba(0,0,0,.38)');
                        shade.addColorStop(1,'rgba(0,0,0,.92)');
                        ctx.fillStyle = shade;
                        ctx.fillRect(0,0,w,h);
                        ctx.fillStyle = accent;
                        ctx.fillRect(w*.08,h*.76,w*.12,Math.max(8,h*.014));
                    } else {
                        // Bold diagonal panel and graphic accent.
                        ctx.fillStyle = 'rgba(12,18,42,.84)';
                        ctx.beginPath();
                        if (alignRight) {
                            ctx.moveTo(w*.32,0); ctx.lineTo(w,0); ctx.lineTo(w,h); ctx.lineTo(w*.12,h);
                        } else {
                            ctx.moveTo(0,0); ctx.lineTo(w*.72,0); ctx.lineTo(w*.88,h); ctx.lineTo(0,h);
                        }
                        ctx.closePath(); ctx.fill();
                        ctx.fillStyle = accent;
                        ctx.beginPath();
                        ctx.arc(alignRight ? w*.86 : w*.14,h*.18,Math.max(24,w*.035),0,Math.PI*2);
                        ctx.fill();
                    }

                    const maxTextWidth = w*.78;
                    ctx.font = (fontChoice === 'bold' ? '900 ' : '800 ') + titleFont + 'px ' + fontFamily;
                    titleWords.forEach(word => {
                        const candidate = line ? line + ' ' + word : word;
                        if (ctx.measureText(candidate).width > maxTextWidth && line) {
                            lines.push(line); line = word;
                        } else line = candidate;
                    });
                    if (line) lines.push(line);

                    // Automatically shrink oversized headlines until every line fits.
                    while (lines.some(ln => ctx.measureText(ln).width > maxTextWidth) && titleFont > 18) {
                        titleFont -= 2;
                        ctx.font = (fontChoice === 'bold' ? '900 ' : '800 ') + titleFont + 'px ' + fontFamily;
                    }
                    const visibleLines = lines.slice(0,4);
                    const autoStartY = concept.mode === 'cinematic' ? h*.70 : h*.69;
                    const startY = textPosition === 'top' ? h*.28 :
                        textPosition === 'middle' ? h*.52 :
                        textPosition === 'bottom' ? h*.76 : autoStartY;

                    // Optional decorative accents, drawn behind the headline.
                    if (decoration === 'circle') {
                        ctx.fillStyle = accent;
                        ctx.globalAlpha = .82;
                        ctx.beginPath(); ctx.arc(w*.88,h*.18,Math.max(18,w*.035),0,Math.PI*2); ctx.fill();
                        ctx.globalAlpha = .35;
                        ctx.beginPath(); ctx.arc(w*.12,h*.82,Math.max(24,w*.055),0,Math.PI*2); ctx.fill();
                        ctx.globalAlpha = 1;
                    } else if (decoration === 'spark') {
                        ctx.fillStyle = accent;
                        const sx = w*.88, sy = h*.22, r = Math.max(16,w*.035);
                        ctx.beginPath();
                        for (let k=0;k<10;k++) {
                            const angle = -Math.PI/2 + k*Math.PI/5;
                            const radius = k%2===0 ? r : r*.42;
                            const px=sx+Math.cos(angle)*radius, py=sy+Math.sin(angle)*radius;
                            if(k===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
                        }
                        ctx.closePath(); ctx.fill();
                    } else if (decoration === 'frame') {
                        ctx.strokeStyle = accent;
                        ctx.lineWidth = Math.max(5,w*.008);
                        const pad = w*.045, corner = w*.09;
                        [[pad,pad,1,1],[w-pad,pad,-1,1],[pad,h-pad,1,-1],[w-pad,h-pad,-1,-1]].forEach(([px,py,dx,dy]) => {
                            ctx.beginPath(); ctx.moveTo(px+dx*corner,py); ctx.lineTo(px,py); ctx.lineTo(px,py+dy*corner); ctx.stroke();
                        });
                    }

                    // Optional panel behind the headline for readability.
                    if (textPanel !== 'none' && visibleLines.length) {
                        ctx.font = (fontChoice === 'bold' ? '900 ' : '800 ') + titleFont + 'px ' + fontFamily;
                        const widest = Math.min(w*.84,Math.max(...visibleLines.map(ln => ctx.measureText(ln).width)));
                        const panelW = widest + w*.075;
                        const panelH = visibleLines.length*titleFont*lineSpacing + w*.035;
                        const panelX = alignRight ? x-panelW : x-w*.035;
                        const panelY = startY-titleFont*.92;
                        ctx.fillStyle = textPanel === 'banner' ? bgColor : textPanel === 'glass' ? 'rgba(0,0,0,.48)' : accent;
                        ctx.globalAlpha = textPanel === 'banner' ? .94 : textPanel === 'glass' ? 1 : .9;
                        if (textPanel === 'pill') {
                            ctx.beginPath(); ctx.roundRect(panelX,panelY,panelW,panelH,Math.max(12,w*.025)); ctx.fill();
                        } else {
                            ctx.fillRect(panelX,panelY,panelW,panelH);
                        }
                        ctx.globalAlpha = 1;
                        ctx.fillStyle = textColor;
                    }
                    ctx.fillStyle = textColor;
                    visibleLines.forEach((ln,i) => {
                        const lineY = startY + i*titleFont*lineSpacing;
                        ctx.shadowColor = useShadow ? 'rgba(0,0,0,.65)' : 'transparent';
                        ctx.shadowBlur = useShadow ? Math.max(3,w*.008) : 0;
                        if (useOutline) {
                            ctx.lineWidth = Math.max(2,w*.0035);
                            ctx.strokeStyle = 'rgba(0,0,0,.9)';
                            ctx.strokeText(ln,x,lineY,w*.82);
                        }
                        ctx.fillText(ln,x,lineY,w*.82);
                    });
                    ctx.shadowBlur = 0;
                    const titleBlockBottom = startY + Math.max(0,visibleLines.length-1)*titleFont*lineSpacing;
                    if (subtitle) {
                        const subFontPx = Math.max(14,Math.round(subtitleFont*subtitleScale));
                        ctx.font = '500 ' + subFontPx + 'px ' + fontFamily;
                        ctx.fillStyle = subtitleColor;
                        let subY = titleBlockBottom + subFontPx*1.35;
                        if (subtitlePosition === 'top') subY = h*.16 + subFontPx;
                        if (subtitlePosition === 'bottom') subY = h*.91;
                        ctx.shadowColor = useShadow ? 'rgba(0,0,0,.65)' : 'transparent';
                        ctx.shadowBlur = useShadow ? Math.max(2,w*.005) : 0;
                        if (useOutline) {
                            ctx.lineWidth = Math.max(2,w*.0025);
                            ctx.strokeStyle = 'rgba(0,0,0,.9)';
                            ctx.strokeText(subtitle,x,subY,w*.82);
                        }
                        ctx.fillText(subtitle,x,subY,w*.82);
                        ctx.shadowBlur = 0;
                    }

                    ctx.font = '700 ' + Math.max(13,Math.round(w*.022)) + 'px Arial';
                    ctx.fillStyle = accent;
                    ctx.fillText(concept.label.toUpperCase(),x,h*.94);
                    ctx.restore();

                    const wrap=document.createElement('div'); wrap.className='studio-preview';
                    const heading=document.createElement('strong'); heading.textContent=concept.label+' Concept';
                    const previewCanvas=document.createElement('canvas');
                    previewCanvas.width=w; previewCanvas.height=h; previewCanvas.className='studio-canvas';
                    const previewCtx = previewCanvas.getContext('2d');
                    const basePreview = document.createElement('canvas');
                    basePreview.width = w; basePreview.height = h;
                    basePreview.getContext('2d').drawImage(canvas,0,0);
                    const extraText = document.getElementById('studioExtraText').value.trim();
                    const extraColor = document.getElementById('studioExtraColor').value || '#ffffff';
                    const extraSize = Number(document.getElementById('studioExtraSize').value || 85) / 100;
                    const logoSizeFactor = Number(document.getElementById('studioLogoSize').value || 100) / 100;
                    const stickerSizeFactor = Number(document.getElementById('studioStickerSize').value || 100) / 100;
                    const stickerRotation = Number(document.getElementById('studioStickerRotation').value || 0) * Math.PI / 180;
                    const stickerFontSize = Math.max(24,Math.round(Math.min(w*.095,h*.12)*stickerSizeFactor));
                    let stickerX = w*.88, stickerY = h*.22, draggingSticker = false;
                    const logoScale = logoBitmap ? Math.min((w*.17)/logoBitmap.width,(h*.15)/logoBitmap.height)*logoSizeFactor : 0;
                    const logoW = logoBitmap ? logoBitmap.width*logoScale : 0;
                    const logoH = logoBitmap ? logoBitmap.height*logoScale : 0;
                    const logoMargin = w*.035;
                    let logoX = logoPosition.includes('right') ? w-logoMargin-logoW : logoMargin;
                    let logoY = logoPosition.startsWith('top') ? logoMargin : h-logoMargin-logoH;
                    let draggingLogo = false;
                    let extraX = w * .5, extraY = h * .84, draggingExtra = false;
                    const layerOrder = ['logo','sticker','extra'];
                    const layerSelect = document.getElementById('studioActiveLayer');
                    const undoHistory = [];
                    const redoHistory = [];
                    const captureEditorState = () => ({
                        logoX, logoY, stickerX, stickerY, extraX, extraY,
                        layerOrder: [...layerOrder]
                    });
                    const restoreEditorState = state => {
                        logoX = state.logoX; logoY = state.logoY;
                        stickerX = state.stickerX; stickerY = state.stickerY;
                        extraX = state.extraX; extraY = state.extraY;
                        layerOrder.splice(0,layerOrder.length,...state.layerOrder);
                        drawInteractivePreview();
                    };
                    const rememberEditorState = () => {
                        undoHistory.push(captureEditorState());
                        if (undoHistory.length > 40) undoHistory.shift();
                        redoHistory.length = 0;
                    };
                    const drawLayer = layer => {
                        if (layer === 'logo' && logoBitmap) {
                            previewCtx.save();
                            previewCtx.shadowColor = 'rgba(0,0,0,.45)';
                            previewCtx.shadowBlur = Math.max(4,w*.008);
                            previewCtx.drawImage(logoBitmap,logoX,logoY,logoW,logoH);
                            previewCtx.restore();
                        } else if (layer === 'sticker' && selectedSticker !== 'none') {
                            previewCtx.save();
                            previewCtx.translate(stickerX,stickerY);
                            previewCtx.rotate(stickerRotation);
                            previewCtx.font = stickerFontSize + 'px Arial';
                            previewCtx.textAlign = 'center';
                            previewCtx.textBaseline = 'middle';
                            previewCtx.shadowColor = 'rgba(0,0,0,.5)';
                            previewCtx.shadowBlur = Math.max(3,w*.006);
                            previewCtx.fillText(selectedSticker,0,0);
                            previewCtx.restore();
                        } else if (layer === 'extra' && extraText) {
                            const extraFontPx = Math.max(18,Math.round(w*.052*extraSize));
                            previewCtx.save();
                            previewCtx.font = '800 ' + extraFontPx + 'px ' + fontFamily;
                            previewCtx.textAlign = 'center';
                            previewCtx.textBaseline = 'middle';
                            previewCtx.fillStyle = extraColor;
                            previewCtx.shadowColor = 'rgba(0,0,0,.75)';
                            previewCtx.shadowBlur = Math.max(4,w*.008);
                            previewCtx.lineWidth = Math.max(2,w*.003);
                            previewCtx.strokeStyle = 'rgba(0,0,0,.65)';
                            previewCtx.strokeText(extraText,extraX,extraY,w*.86);
                            previewCtx.fillText(extraText,extraX,extraY,w*.86);
                            previewCtx.restore();
                        }
                    };
                    const drawInteractivePreview = () => {
                        previewCtx.clearRect(0,0,w,h);
                        previewCtx.drawImage(basePreview,0,0);
                        layerOrder.forEach(drawLayer);
                    };
                    drawInteractivePreview();
                    document.getElementById('studioLayerForward').onclick = () => {
                        const layer = layerSelect.value, index = layerOrder.indexOf(layer);
                        if (index < layerOrder.length-1) {
                            rememberEditorState();
                            [layerOrder[index],layerOrder[index+1]] = [layerOrder[index+1],layerOrder[index]];
                            drawInteractivePreview();
                        }
                    };
                    document.getElementById('studioLayerBackward').onclick = () => {
                        const layer = layerSelect.value, index = layerOrder.indexOf(layer);
                        if (index > 0) {
                            rememberEditorState();
                            [layerOrder[index],layerOrder[index-1]] = [layerOrder[index-1],layerOrder[index]];
                            drawInteractivePreview();
                        }
                    };
                    if (extraText || logoBitmap || selectedSticker !== 'none') {
                        previewCanvas.style.touchAction = 'none';
                        previewCanvas.style.cursor = 'grab';
                        const getCanvasPoint = event => {
                            const rect = previewCanvas.getBoundingClientRect();
                            return {
                                x:(event.clientX-rect.left)*w/rect.width,
                                y:(event.clientY-rect.top)*h/rect.height
                            };
                        };
                        let dragStartState = null;
                        previewCanvas.addEventListener('pointerdown', event => {
                            const p = getCanvasPoint(event);
                            if (selectedSticker !== 'none' && Math.abs(p.x-stickerX) < stickerFontSize*.9 && Math.abs(p.y-stickerY) < stickerFontSize*.9) {
                                dragStartState = captureEditorState();
                                draggingSticker = true;
                                previewCanvas.setPointerCapture(event.pointerId);
                                previewCanvas.style.cursor = 'grabbing';
                                event.preventDefault();
                                return;
                            }
                            if (logoBitmap && p.x >= logoX-12 && p.x <= logoX+logoW+12 && p.y >= logoY-12 && p.y <= logoY+logoH+12) {
                                dragStartState = captureEditorState();
                                draggingLogo = true;
                                previewCanvas.setPointerCapture(event.pointerId);
                                previewCanvas.style.cursor = 'grabbing';
                                event.preventDefault();
                                return;
                            }
                            if (Math.abs(p.x-extraX) < w*.44 && Math.abs(p.y-extraY) < h*.09) {
                                dragStartState = captureEditorState();
                                draggingExtra = true;
                                previewCanvas.setPointerCapture(event.pointerId);
                                previewCanvas.style.cursor = 'grabbing';
                                event.preventDefault();
                            }
                        });
                        previewCanvas.addEventListener('pointermove', event => {
                            if (!draggingExtra && !draggingLogo && !draggingSticker) return;
                            const p = getCanvasPoint(event);
                            if (draggingSticker) {
                                stickerX = Math.max(stickerFontSize*.55,Math.min(w-stickerFontSize*.55,p.x));
                                stickerY = Math.max(stickerFontSize*.55,Math.min(h-stickerFontSize*.55,p.y));
                            } else if (draggingLogo) {
                                logoX = Math.max(0,Math.min(w-logoW,p.x-logoW/2));
                                logoY = Math.max(0,Math.min(h-logoH,p.y-logoH/2));
                            } else {
                                extraX = Math.max(w*.06,Math.min(w*.94,p.x));
                                extraY = Math.max(h*.06,Math.min(h*.94,p.y));
                            }
                            drawInteractivePreview();
                        });
                        const stopDragging = () => {
                            const wasDragging = draggingExtra || draggingLogo || draggingSticker;
                            draggingExtra = false;
                            draggingLogo = false;
                            draggingSticker = false;
                            if (wasDragging && dragStartState) {
                                const now = captureEditorState();
                                if (JSON.stringify(now) !== JSON.stringify(dragStartState)) {
                                    undoHistory.push(dragStartState);
                                    if (undoHistory.length > 40) undoHistory.shift();
                                    redoHistory.length = 0;
                                }
                            }
                            dragStartState = null;
                            previewCanvas.style.cursor = 'grab';
                        };
                        previewCanvas.addEventListener('pointerup',stopDragging);
                        previewCanvas.addEventListener('pointercancel',stopDragging);
                    }
                    const historyControls = document.createElement('div');
                    historyControls.className = 'studio-two';
                    const undoButton = document.createElement('button');
                    undoButton.type = 'button'; undoButton.className = 'action-btn'; undoButton.textContent = '↶ Undo';
                    const redoButton = document.createElement('button');
                    redoButton.type = 'button'; redoButton.className = 'action-btn'; redoButton.textContent = '↷ Redo';
                    const refreshHistoryButtons = () => {
                        undoButton.disabled = undoHistory.length === 0;
                        redoButton.disabled = redoHistory.length === 0;
                    };
                    undoButton.onclick = () => {
                        if (!undoHistory.length) return;
                        redoHistory.push(captureEditorState());
                        restoreEditorState(undoHistory.pop());
                        refreshHistoryButtons();
                    };
                    redoButton.onclick = () => {
                        if (!redoHistory.length) return;
                        undoHistory.push(captureEditorState());
                        restoreEditorState(redoHistory.pop());
                        refreshHistoryButtons();
                    };
                    historyControls.append(undoButton,redoButton);
                    refreshHistoryButtons();

                    const downloadControls=document.createElement('div');
                    downloadControls.className='studio-two';
                    const downloadPng=document.createElement('button');
                    downloadPng.className='action-btn'; downloadPng.type='button'; downloadPng.textContent='Download PNG';
                    downloadPng.onclick=()=>{
                        const a=document.createElement('a');
                        a.download='smarttoolshub-'+concept.label.toLowerCase()+'.png';
                        a.href=previewCanvas.toDataURL('image/png');
                        a.click();
                    };
                    const downloadJpg=document.createElement('button');
                    downloadJpg.className='action-btn'; downloadJpg.type='button'; downloadJpg.textContent='Download JPG';
                    downloadJpg.onclick=()=>{
                        downloadJpg.disabled=true;
                        downloadJpg.textContent='Preparing JPG…';
                        previewCanvas.toBlob(blob=>{
                            downloadJpg.disabled=false;
                            downloadJpg.textContent='Download JPG';
                            if(!blob){status.textContent='JPG export failed. Please try again.';return;}
                            const url=URL.createObjectURL(blob);
                            const a=document.createElement('a');
                            a.download='smarttoolshub-'+concept.label.toLowerCase()+'.jpg';
                            a.href=url;
                            a.click();
                            setTimeout(()=>URL.revokeObjectURL(url),1500);
                            status.textContent='JPG image downloaded successfully.';
                        },'image/jpeg',0.92);
                    };
                    const downloadWebp=document.createElement('button');
                    downloadWebp.className='action-btn'; downloadWebp.type='button'; downloadWebp.textContent='Download WebP';
                    downloadWebp.onclick=()=>{
                        downloadWebp.disabled=true;
                        downloadWebp.textContent='Preparing WebP…';
                        previewCanvas.toBlob(blob=>{
                            downloadWebp.disabled=false;
                            downloadWebp.textContent='Download WebP';
                            if(!blob){status.textContent='WebP export failed. Please try again.';return;}
                            const isWebp=blob.type==='image/webp';
                            const url=URL.createObjectURL(blob);
                            const a=document.createElement('a');
                            a.download='smarttoolshub-'+concept.label.toLowerCase()+(isWebp?'.webp':'.png');
                            a.href=url;
                            a.click();
                            setTimeout(()=>URL.revokeObjectURL(url),1500);
                            status.textContent=isWebp?'WebP image downloaded successfully.':'WebP is not supported by this browser; PNG was downloaded instead.';
                        },'image/webp',0.90);
                    };
                    const copyImage=document.createElement('button');
                    copyImage.className='action-btn'; copyImage.type='button'; copyImage.textContent='Copy Image';
                    copyImage.onclick=async()=>{
                        if(!navigator.clipboard || typeof ClipboardItem==='undefined' || !navigator.clipboard.write){
                            status.textContent='Image clipboard is not supported in this browser. Please use Download PNG instead.';
                            return;
                        }
                        copyImage.disabled=true;
                        copyImage.textContent='Copying…';
                        try{
                            const blob=await new Promise(resolve=>previewCanvas.toBlob(resolve,'image/png'));
                            if(!blob) throw new Error('Image could not be prepared.');
                            await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);
                            status.textContent='Image copied. You can now paste it into a supported app.';
                        }catch(error){
                            status.textContent='Could not copy image. Check browser clipboard permission or use Download PNG.';
                        }finally{
                            copyImage.disabled=false;
                            copyImage.textContent='Copy Image';
                        }
                    };
                    const shareImage=document.createElement('button');
                    shareImage.className='action-btn'; shareImage.type='button'; shareImage.textContent='Share Image';
                    shareImage.onclick=async()=>{
                        if(!navigator.share){
                            status.textContent='Image sharing is not supported in this browser. Please download the PNG and share it from your device.';
                            return;
                        }
                        shareImage.disabled=true;
                        shareImage.textContent='Preparing…';
                        try{
                            const blob=await new Promise(resolve=>previewCanvas.toBlob(resolve,'image/png'));
                            if(!blob) throw new Error('Image could not be prepared.');
                            const file=new File([blob],'smarttoolshub-'+concept.label.toLowerCase()+'.png',{type:'image/png'});
                            if(!navigator.canShare || !navigator.canShare({files:[file]})){
                                status.textContent='This browser cannot share image files directly. Please download the PNG and share it from your device.';
                                return;
                            }
                            await navigator.share({files:[file],title:'SmartToolsHub Design',text:'Created with SmartToolsHub'});
                            status.textContent='Share sheet opened successfully.';
                        }catch(error){
                            if(error.name==='AbortError'){
                                status.textContent='Sharing was cancelled.';
                            }else{
                                status.textContent='Could not share this image. Please download the PNG and share it from your device.';
                            }
                        }finally{
                            shareImage.disabled=false;
                            shareImage.textContent='Share Image';
                        }
                    };
                    downloadControls.append(downloadPng,downloadJpg,downloadWebp,copyImage,shareImage);
                    wrap.append(heading,previewCanvas,historyControls,downloadControls); previews.appendChild(wrap);
                });
                const downloadAllButton=document.createElement('button');
                downloadAllButton.className='action-btn';
                downloadAllButton.type='button';
                downloadAllButton.textContent='Download All 3 PNGs';
                downloadAllButton.onclick=async()=>{
                    const canvases=Array.from(previews.querySelectorAll('canvas.studio-canvas'));
                    if(!canvases.length){status.textContent='No previews are available to download.';return;}
                    downloadAllButton.disabled=true;
                    downloadAllButton.textContent='Preparing all PNGs…';
                    try{
                        for(let i=0;i<canvases.length;i++){
                            const blob=await new Promise(resolve=>canvases[i].toBlob(resolve,'image/png'));
                            if(!blob) throw new Error('Preview '+(i+1)+' could not be prepared.');
                            const url=URL.createObjectURL(blob);
                            const link=document.createElement('a');
                            link.href=url;
                            link.download='smarttoolshub-preview-'+(i+1)+'.png';
                            document.body.appendChild(link);
                            link.click();
                            link.remove();
                            setTimeout(()=>URL.revokeObjectURL(url),3000);
                            if(i<canvases.length-1) await new Promise(resolve=>setTimeout(resolve,600));
                        }
                        status.textContent='All preview PNG downloads have been started. If asked, allow multiple downloads in your browser.';
                    }catch(error){
                        status.textContent=error.message||'Could not download all previews. Try downloading them one at a time.';
                    }finally{
                        downloadAllButton.disabled=false;
                        downloadAllButton.textContent='Download All 3 PNGs';
                    }
                };
                previews.prepend(downloadAllButton);
                artwork.close();
                if (logoBitmap) logoBitmap.close();
                const remaining = response ? response.headers.get('X-Design-Daily-Remaining') : null;
                status.textContent = (mediaImage ? 'Your uploaded image / selected video frame is ready.' : 'AI background created.') + ' Three editable design layouts are ready.' +
                    (remaining !== null ? ' Your remaining AI designs today: ' + remaining + '.' : ' This upload-based design did not use an AI generation allowance.');
            } catch (error) {
                status.textContent = error.message || 'Something went wrong. Please try again.';
            } finally {
                generateButton.disabled = false;
                generateButton.textContent = 'Generate AI design';
            }
        };

    });
});


// =====================================
// CODE CHECKER — LOCAL, NON-EXECUTING VALIDATION
// User code is parsed/checked only; it is never run.
// =====================================
document.querySelectorAll('[data-tool="codechecker"]').forEach(button => {
    button.addEventListener('click', () => {
        showTool('Code Checker', `
            <p class="field-help">Paste your code, choose its type, and run a basic check. Your code is checked in this browser and is never executed by this tool.</p>
            <label class="field-label" for="codeCheckType">Code type</label>
            <select id="codeCheckType" class="field-input">
                <option value="javascript">JavaScript</option>
                <option value="json">JSON</option>
                <option value="html">HTML</option>
                <option value="css">CSS</option>
            </select>
            <label class="field-label" for="codeCheckInput">Paste code</label>
            <textarea id="codeCheckInput" class="field-input" rows="12" spellcheck="false" placeholder="Paste your code here..."></textarea>
            <div class="studio-two" style="margin-top:12px;">
                <button type="button" class="action-btn" id="runCodeCheck">Check Code</button>
                <button type="button" class="action-btn" id="clearCodeCheck">Clear</button>
            </div>
            <div id="codeCheckResult" class="result" style="margin-top:14px;" aria-live="polite">Your check result will appear here.</div>
            <p class="field-help">Note: This is a basic browser-side checker, not a complete security audit, linter, or guarantee that code will work in every environment.</p>
        `);

        const type = document.getElementById('codeCheckType');
        const input = document.getElementById('codeCheckInput');
        const result = document.getElementById('codeCheckResult');
        document.getElementById('runCodeCheck').addEventListener('click', () => {
            const code = input.value;
            if (!code.trim()) {
                result.textContent = 'Please paste some code first.';
                return;
            }
            try {
                if (type.value === 'json') {
                    JSON.parse(code);
                    result.textContent = '✓ Valid JSON syntax.';
                } else if (type.value === 'javascript') {
                    // Compile for syntax validation only. Never invoke or execute the code.
                    new Function(code);
                    result.textContent = '✓ JavaScript syntax looks valid. The code was not executed.';
                } else if (type.value === 'html') {
                    const doc = new DOMParser().parseFromString(code, 'text/html');
                    const parserErrors = doc.querySelectorAll('parsererror');
                    if (parserErrors.length) throw new Error('The HTML parser reported an error.');
                    result.textContent = '✓ HTML was parsed by the browser. Elements detected: ' + doc.body.querySelectorAll('*').length + '. Browsers may automatically repair malformed HTML, so this is a basic check.';
                } else if (type.value === 'css') {
                    const sheet = new CSSStyleSheet();
                    sheet.replaceSync(code);
                    result.textContent = '✓ CSS parsed successfully by this browser.';
                }
            } catch (error) {
                result.textContent = '✗ Check failed: ' + (error && error.message ? error.message : 'Invalid syntax.');
            }
        });
        document.getElementById('clearCodeCheck').addEventListener('click', () => {
            input.value = '';
            result.textContent = 'Code cleared. Paste code to check again.';
        });
    });
});


// =====================================
// URL SLUG GENERATOR — LOCAL TEXT TOOL
// =====================================
document.querySelectorAll('[data-tool="slug"]').forEach(button => {
    button.addEventListener('click', () => {
        showTool('URL Slug Generator', `
            <p class="field-help">Convert a page title into a clean URL-friendly slug for articles, products and website pages.</p>
            <label class="field-label" for="slugTitleInput">Page title or text</label>
            <textarea id="slugTitleInput" class="field-input" rows="4" placeholder="Enter your page title..."></textarea>
            <label class="field-label" for="slugSeparator">Word separator</label>
            <select id="slugSeparator" class="field-input">
                <option value="-">Hyphen (-) — recommended for most URLs</option>
                <option value="_">Underscore (_)</option>
            </select>
            <label class="field-label" for="slugOutput">Generated URL slug</label>
            <input id="slugOutput" class="field-input" type="text" readonly placeholder="your-url-slug">
            <div class="studio-two" style="margin-top:12px;">
                <button type="button" class="action-btn" id="generateSlug">Generate Slug</button>
                <button type="button" class="action-btn" id="copySlug">Copy Slug</button>
                <button type="button" class="action-btn" id="clearSlug">Clear</button>
            </div>
            <p class="field-help">Tip: Keep slugs short, descriptive and readable. This tool creates a slug only; it does not publish or change your website URL.</p>
        `);
        const title = document.getElementById('slugTitleInput');
        const separator = document.getElementById('slugSeparator');
        const output = document.getElementById('slugOutput');
        function makeSlug() {
            const sep = separator.value;
            let value = title.value.trim().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
            value = value.toLocaleLowerCase()
                .replace(/[^\p{L}\p{N}]+/gu, sep)
                .replace(new RegExp('^\\' + sep + '+|' + '\\' + sep + '+$', 'g'), '')
                .replace(new RegExp('\\' + sep + '{2,}', 'g'), sep);
            output.value = value;
        }
        document.getElementById('generateSlug').addEventListener('click', makeSlug);
        title.addEventListener('input', makeSlug);
        separator.addEventListener('change', makeSlug);
        document.getElementById('copySlug').addEventListener('click', async () => {
            if (!output.value) makeSlug();
            if (!output.value) return;
            const copyButton = document.getElementById('copySlug');
            try {
                await navigator.clipboard.writeText(output.value);
                copyButton.textContent = 'Copied!';
            } catch (err) {
                output.focus();
                output.select();
                copyButton.textContent = 'Select and copy';
            }
        });
        document.getElementById('clearSlug').addEventListener('click', () => {
            title.value = '';
            output.value = '';
            title.focus();
        });
        makeSlug();
    });
});


// =====================================
// =====================================
// SOCIAL TRAFFIC BOOSTER — MEMBERSHIP AND CONTENT REVIEW POLICY
// Registration, submission storage, human moderation and payments are not live yet.
document.querySelectorAll('[data-tool="trafficbooster"]').forEach(button => {
    button.addEventListener('click', () => {
        showTool('Social Traffic Booster — Memberships & Review Policy', `
            <p class="studio-note">Share a public link for human review, or browse links approved for discovery. Visitors are always free to open a link or skip it. No forced pop-ups, automatic clicks or fake visits.</p>

            <section class="stb-policy-box" aria-labelledby="stbBrowseHeading">
                <h3 id="stbBrowseHeading">Discover shared links</h3>
                <p class="studio-note">Approved links will appear here. A visitor can read the description, choose whether to open the destination, or skip and continue. Opening a link is always optional.</p>
                <article class="stb-link-card" style="padding:18px;border:1px solid var(--line);border-radius:14px;margin-top:14px;background:rgba(120,130,170,.08);">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
                        <span class="tool-tag">EXAMPLE LINK — DEMO</span>
                        <span class="field-help">Source: Reddit</span>
                    </div>
                    <h4 style="margin:12px 0 6px;font-size:18px;">Marketing &amp; AI Community</h4>
                    <p style="margin:0 0 10px;color:var(--muted);font-size:13px;">r/MarketingandAI</p>
                    <div style="padding:14px;border-radius:10px;background:rgba(120,130,170,.10);">
                        <strong style="font-size:13px;">Link preview</strong>
                        <p style="font-size:13px;line-height:1.65;margin:8px 0 0;">Explore a discussion shared in the Marketing and AI community. Open the original Reddit page to read the full post and its comments.</p>
                    </div>
                    <p class="field-help" style="overflow-wrap:anywhere;margin:12px 0 0;">reddit.com/r/MarketingandAI/s/TFCtabutNa</p>
                    <p class="field-help">Demo description written by SmartToolsHub. The original Reddit post text and media are not copied into this preview. This example has not been reviewed or approved.</p>
                    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;">
                        <a class="action-btn" href="https://www.reddit.com/r/MarketingandAI/s/TFCtabutNa" target="_blank" rel="noopener noreferrer">Open Full Post ↗</a>
                        <button type="button" class="action-btn" id="stbSkipContinue">Skip &amp; Continue</button>
                    </div>
                    <p id="stbBrowseStatus" class="field-help" role="status" aria-live="polite">Read the preview, then choose Open or Skip. Both choices are optional.</p>
                </article>
                <p class="field-help">New campaign links will appear here only after human review and approval.</p>
            </section>

            <div class="stb-plan-grid">
                <section class="stb-plan stb-free">
                    <span class="stb-plan-label">START HERE</span>
                    <h3>Free Membership</h3>
                    <div class="stb-price">Free</div>
                    <ul>
                        <li>Basic campaign planning</li>
                        <li>Limited promotion drafts</li>
                        <li>Basic marketing guidance</li>
                        <li>Human review required</li>
                    </ul>
                    <button type="button" class="action-btn stb-plan-choice" data-plan="Free">Choose Free</button>
                </section>
                <section class="stb-plan stb-premium">
                    <span class="stb-plan-label">MORE FEATURES</span>
                    <h3>Premium Membership</h3>
                    <div class="stb-price">Coming soon</div>
                    <ul>
                        <li>Higher campaign-draft allowance</li>
                        <li>Advanced planning features</li>
                        <li>Expanded campaign reports</li>
                        <li>Human review required</li>
                    </ul>
                    <button type="button" class="action-btn stb-plan-choice" data-plan="Premium">Choose Premium</button>
                </section>
            </div>

            <div class="stb-policy-box">
                <h3>Content submission and review rules</h3>
                <p class="studio-note">The same content standards apply to Free and Premium members.</p>
                <p class="studio-note"><strong>Allowed for review:</strong> lawful blogs, articles, websites, products, services, portfolios and social-media posts, provided the content follows these rules and the destination platform's policies.</p>
                <label><input type="checkbox" class="stb-policy-check"> I will submit only content that I own or am authorized to promote, and I am responsible for its accuracy and claims.</label>
                <label><input type="checkbox" class="stb-policy-check"> I will not submit illegal, fraudulent, deceptive, misleading, hateful, threatening or harassing content.</label>
                <label><input type="checkbox" class="stb-policy-check"> I will not submit NSFW, sexually explicit, exploitative or adult content, or content promoting adultery/infidelity.</label>
                <label><input type="checkbox" class="stb-policy-check"> I will not submit sectarian provocation, content intended to offend religious communities, or campaigns attacking or harassing public officials or government institutions.</label>
                <label><input type="checkbox" class="stb-policy-check"> I will follow the rules of Reddit communities and all other platforms, and will not use bots, spam, fake visits, fake accounts or fake engagement.</label>
                <label><input type="checkbox" class="stb-policy-check"> I understand that every submission is subject to human review and may be rejected, paused or removed if it appears to breach these rules or applicable law.</label>
                <label><input type="checkbox" class="stb-policy-check"> I understand that this service does not guarantee legal approval, platform acceptance or traffic, and that these confirmations do not remove legal responsibilities.</label>
                <p class="stb-policy-footnote">No campaign will be promoted before approval. Human review, secure submission storage, account registration and payments are future development steps and are not active in this preview.</p>
                <button type="button" class="action-btn" id="stbContinue" disabled>Continue to account setup</button>
                <p id="stbMembershipStatus" class="field-help" role="status" aria-live="polite">Choose a plan and confirm every rule to continue.</p>
            </div>
        `);

        const skipButton = document.getElementById('stbSkipContinue');
        skipButton.addEventListener('click', () => {
            document.getElementById('stbBrowseStatus').textContent = 'You skipped this example. No destination was opened and no outbound visit was counted. There are no more demo links yet.';
        });

        let selectedPlan = '';
        const checks = [...document.querySelectorAll('.stb-policy-check')];
        const continueButton = document.getElementById('stbContinue');
        const status = document.getElementById('stbMembershipStatus');
        const updateGate = () => {
            continueButton.disabled = !selectedPlan || !checks.every(check => check.checked);
            status.textContent = !selectedPlan
                ? 'Please choose Free or Premium.'
                : !checks.every(check => check.checked)
                    ? 'Please review and confirm every content rule.'
                    : selectedPlan + ' plan selected. Secure account setup and the moderation workflow still need to be developed.';
        };
        document.querySelectorAll('.stb-plan-choice').forEach(choice => {
            choice.addEventListener('click', () => {
                selectedPlan = choice.dataset.plan;
                document.querySelectorAll('.stb-plan-choice').forEach(item => item.classList.toggle('is-selected', item === choice));
                updateGate();
            });
        });
        checks.forEach(check => check.addEventListener('change', updateGate));
        continueButton.addEventListener('click', () => {
            if (!selectedPlan || !checks.every(check => check.checked)) return;
            const policyBox = document.querySelector('.stb-policy-box');
            if (document.getElementById('stbCampaignForm')) return;
            const form = document.createElement('section');
            form.className = 'stb-policy-box';
            form.id = 'stbCampaignForm';
            form.innerHTML = `
                <h3>Submit a campaign for review</h3>
                <p class="studio-note">Your campaign will be saved as Pending. It will not be promoted unless a reviewer approves it. Do not include passwords, payment details or sensitive personal information.</p>
                <label class="field-label" for="stbCampaignTitle">Campaign title</label>
                <input class="field-input" id="stbCampaignTitle" maxlength="100" required placeholder="Example: My new blog launch">
                <label class="field-label" for="stbCampaignPlatform">Main platform</label>
                <select class="field-input" id="stbCampaignPlatform">
                    <option value="">Choose a platform</option>
                    <option>Pinterest</option><option>Threads</option><option>X</option><option>Reddit</option><option>Facebook</option><option>LinkedIn</option><option>Other</option>
                </select>
                <label class="field-label" for="stbCampaignType">Content type</label>
                <select class="field-input" id="stbCampaignType">
                    <option value="">Choose content type</option>
                    <option>Blog or article</option><option>Website</option><option>Product</option><option>Service</option><option>Portfolio</option><option>Social media post</option><option>Other</option>
                </select>
                <label class="field-label" for="stbCampaignUrl">Public page URL</label>
                <input class="field-input" id="stbCampaignUrl" type="url" maxlength="2048" required placeholder="https://example.com/page">
                <label class="field-label" for="stbCampaignDescription">Short campaign description</label>
                <textarea class="field-input" id="stbCampaignDescription" rows="5" maxlength="1200" required placeholder="Explain what you want to promote and who it may help."></textarea>
                <button type="button" class="action-btn" id="stbSubmitCampaign">Submit for human review</button>
                <p id="stbSubmitStatus" class="field-help" role="status" aria-live="polite">All submissions begin in Pending status.</p>
            `;
            policyBox.after(form);
            form.scrollIntoView({behavior:'smooth',block:'start'});
            status.textContent = selectedPlan + ' plan selected. Complete the campaign details below.';
            document.getElementById('stbSubmitCampaign').addEventListener('click', async () => {
                const submit = document.getElementById('stbSubmitCampaign');
                const result = document.getElementById('stbSubmitStatus');
                const payload = {
                    plan:selectedPlan,
                    title:document.getElementById('stbCampaignTitle').value.trim(),
                    platform:document.getElementById('stbCampaignPlatform').value,
                    contentType:document.getElementById('stbCampaignType').value,
                    url:document.getElementById('stbCampaignUrl').value.trim(),
                    description:document.getElementById('stbCampaignDescription').value.trim(),
                    policyAccepted:checks.every(check=>check.checked)
                };
                if(!payload.title || !payload.platform || !payload.contentType || !payload.url || !payload.description){
                    result.textContent='Please complete every field.';
                    return;
                }
                submit.disabled=true;
                submit.textContent='Submitting…';
                result.textContent='Sending your campaign securely…';
                try{
                    const response=await fetch('/api/campaigns',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
                    const data=await response.json();
                    if(!response.ok) throw new Error(data.error||'Submission could not be saved.');
                    result.textContent='Submission received. Reference: '+data.id+'. Status: Pending. Nothing will be promoted before human approval.';
                    submit.textContent='Submitted';
                    form.querySelectorAll('input,select,textarea').forEach(el=>el.disabled=true);
                }catch(error){
                    result.textContent=(error.message||'Could not submit.')+' Please try again later.';
                    submit.disabled=false;
                    submit.textContent='Submit for human review';
                }
            });
        });
    });
});
