// Free portfolio agent — runs entirely in the browser. No API, no key, no cost.
// It matches keywords in the visitor's message, answers from the facts below
// (English or Taglish) and can act on the page: scroll to sections, switch the
// theme, copy the email, download the CV, open links, and guide a visitor
// through a project inquiry that becomes a ready-to-send email to Charles.
(function () {
    const { EMAIL, FALLBACK, findAnswer } = window.ChatBrain;

    // ---------- Agent actions ----------
    // Words that mean "take me there" — then the agent scrolls instead of only answering.
    const NAV_WORDS = ['show', 'go to', 'go', 'open', 'take me', 'scroll', 'navigate', 'see', 'view', 'punta', 'pakita', 'ipakita', 'tingnan', 'dalhin'];

    function wantsNavigation(norm) {
        return NAV_WORDS.some((w) => norm.includes(' ' + w + ' '));
    }

    function isMobile() {
        return window.matchMedia('(max-width: 680px)').matches;
    }

    function scrollToSection(selector) {
        const target = document.querySelector(selector);
        if (!target) return;
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        const head = target.querySelector('.section-head') || target;
        head.classList.remove('agent-highlight');
        void head.offsetWidth; // restart the animation
        head.classList.add('agent-highlight');
        setTimeout(() => head.classList.remove('agent-highlight'), 2200);
        if (isMobile()) closeChat(); // the panel covers the page on phones
    }

    function setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }

    // Older copy method: works where the Clipboard API is blocked (no focus, http, old browsers).
    function legacyCopy(text) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch { /* nothing else to try */ }
        ta.remove();
    }

    function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(text).catch(() => legacyCopy(text));
        }
        legacyCopy(text);
        return Promise.resolve();
    }

    function downloadCV() {
        const a = document.createElement('a');
        a.href = 'CV/Charles-Rendora-Resume.pdf';
        a.download = 'Charles-Rendora-Resume.pdf';
        document.body.appendChild(a);
        a.click();
        a.remove();
    }

    // Runs an action. Returns a short message to show (or '' for none).
    function runAction(act, tl) {
        if (act.startsWith('scroll:')) {
            scrollToSection(act.slice(7));
            return '';
        }
        if (act.startsWith('theme:')) {
            setTheme(act.slice(6));
            return '';
        }
        if (act.startsWith('open:')) {
            window.open(act.slice(5), '_blank', 'noopener');
            return tl ? 'Binuksan ko sa bagong tab. ↗' : 'Opened it in a new tab. ↗';
        }
        if (act === 'copy-email') {
            copyText(EMAIL);
            return '';
        }
        if (act === 'cv') {
            downloadCV();
            return '';
        }
        if (act === 'inquiry') {
            startInquiry(tl);
            return '';
        }
        return '';
    }

    // ---------- Guided project inquiry ----------
    // Collects a few answers, then builds an email the visitor sends from their
    // own email app. Nothing is stored or sent anywhere by this page.
    const STEPS = [
        {
            key: 'name',
            en: "What's your name?",
            tl: 'Ano ang pangalan mo?',
        },
        {
            key: 'type',
            en: 'What kind of website do you need?',
            tl: 'Anong klaseng website ang kailangan mo?',
            options: ['Business website', 'Online shop', 'Landing page', 'Portfolio', 'Booking system', 'Fix / redesign a site', 'Other'],
        },
        {
            key: 'details',
            en: 'Tell me a bit about it: what is your business, and what should the website do?',
            tl: 'Ikwento mo nang konti: ano ang negosyo mo, at ano ang gusto mong gawin ng website?',
        },
        {
            key: 'budget',
            en: "What's your budget range?",
            tl: 'Magkano ang budget mo?',
            options: ['Under ₱5,000', '₱5,000 – ₱15,000', '₱15,000 – ₱35,000', '₱35,000+', 'Not sure yet'],
        },
        {
            key: 'deadline',
            en: 'When do you need it?',
            tl: 'Kailan mo kailangan?',
            options: ['ASAP', 'Within 2 weeks', 'Within a month', 'Flexible'],
        },
    ];

    let inquiry = null; // { step, tl, answers }

    function startInquiry(tl) {
        inquiry = { step: 0, tl, answers: {} };
        askStep();
    }

    function askStep() {
        const step = STEPS[inquiry.step];
        addMessage('assistant', inquiry.tl ? step.tl : step.en);
        showChips([...(step.options || []), { label: inquiry.tl ? 'Cancel' : 'Cancel', act: 'cancel-inquiry' }]);
        input.placeholder = step.options ? 'Pick one or type your answer...' : 'Type your answer...';
    }

    function cancelText(tl) {
        return tl ? 'Sige, kinansel ko na. May iba pa ba akong maitutulong?' : 'No problem, I cancelled the inquiry. Anything else I can help with?';
    }

    function cancelInquiry() {
        inquiry = null;
        input.placeholder = 'Type your question...';
    }

    function inquirySummary(a) {
        return [
            'Hi Charles,',
            '',
            "I'd like to ask about a website project.",
            '',
            'Name: ' + a.name,
            'Type of website: ' + a.type,
            'Details: ' + a.details,
            'Budget: ' + a.budget,
            'Timeline: ' + a.deadline,
            '',
            'Thanks!',
        ].join('\n');
    }

    function handleInquiryAnswer(text) {
        if (/^(cancel|stop|exit|quit|wag na|huwag na|ayoko na)$/i.test(text.trim())) {
            const tl = inquiry.tl;
            cancelInquiry();
            return { text: cancelText(tl), next: FALLBACK.next };
        }
        const step = STEPS[inquiry.step];
        inquiry.answers[step.key] = text.trim();
        inquiry.step++;
        if (inquiry.step < STEPS.length) {
            const nextStep = STEPS[inquiry.step];
            const thanks = step.key === 'name' ? (inquiry.tl ? `Salamat, ${text.trim()}! ` : `Thanks, ${text.trim()}! `) : '';
            return { text: thanks + (inquiry.tl ? nextStep.tl : nextStep.en), next: [...(nextStep.options || []), { label: 'Cancel', act: 'cancel-inquiry' }], keepInquiry: true };
        }
        // done
        const a = inquiry.answers;
        const tl = inquiry.tl;
        cancelInquiry();
        lastSummary = { subject: `Website inquiry from ${a.name}`, body: inquirySummary(a) };
        return {
            text: (tl
                ? 'Ayos! Ito ang message mo para kay Charles. I-click ang "Send via email" para buksan ito sa email app mo, o i-copy:'
                : 'All set! Here is your message for Charles. Click "Send via email" to open it in your email app, or copy it:') +
                '\n\n' + lastSummary.body,
            next: [
                { label: '✉️ Send via email', act: 'send-mail' },
                { label: 'Copy message', act: 'copy-summary' },
                { label: 'Start over', act: 'inquiry' },
            ],
        };
    }

    let lastSummary = null;

    // ---------- UI ----------
    const launcher = document.getElementById('chat-launcher');
    const panel = document.getElementById('chat-panel');
    const closeBtn = document.getElementById('chat-close');
    const log = document.getElementById('chat-log');
    const form = document.getElementById('chat-form');
    const input = document.getElementById('chat-input');
    const sendBtn = form.querySelector('button[type="submit"]');
    const suggestions = document.getElementById('chat-suggestions');
    let busy = false;

    function openChat() {
        panel.hidden = false;
        launcher.setAttribute('aria-expanded', 'true');
        document.body.classList.add('chat-open');
        input.focus({ preventScroll: true });
    }

    function closeChat() {
        panel.hidden = true;
        launcher.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('chat-open');
    }

    launcher.addEventListener('click', () => (panel.hidden ? openChat() : closeChat()));
    closeBtn.addEventListener('click', () => { closeChat(); launcher.focus(); });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !panel.hidden) { closeChat(); launcher.focus(); }
    });

    function addMessage(role, text) {
        const bubble = document.createElement('div');
        bubble.className = `chat-msg chat-msg--${role}`;
        bubble.textContent = text; // textContent: never inject HTML from user input
        log.appendChild(bubble);
        log.scrollTop = log.scrollHeight;
    }

    // Chips can be plain questions (strings) or actions ({ label, act }).
    function showChips(list) {
        suggestions.replaceChildren(...list.map((item) => {
            const b = document.createElement('button');
            b.type = 'button';
            if (typeof item === 'string') {
                b.textContent = item;
            } else {
                b.textContent = item.label;
                b.dataset.act = item.act;
                b.classList.add('chip-action');
            }
            return b;
        }));
        suggestions.hidden = list.length === 0;
    }

    function showTyping() {
        const el = document.createElement('div');
        el.className = 'chat-msg chat-msg--assistant chat-typing';
        el.setAttribute('aria-label', 'Assistant is typing');
        el.innerHTML = '<span></span><span></span><span></span>';
        log.appendChild(el);
        log.scrollTop = log.scrollHeight;
        return el;
    }

    // Decide the reply (and any action) for a message.
    function respond(text) {
        if (inquiry) return handleInquiryAnswer(text);

        const ans = findAnswer(text);
        const topic = ans.topic;
        const result = { text: ans.text, next: [...(topic.actions || []), ...ans.next] };

        if (topic.act === 'inquiry') {
            result.after = () => startInquiry(ans.tl);
            result.next = [];
        } else if (topic.act) {
            result.after = () => runAction(topic.act, ans.tl);
        } else if (topic.section) {
            if (wantsNavigation(ans.norm)) {
                result.text += ans.tl ? '\n\n(Dinala kita sa section na iyon sa page. 👇)' : '\n\n(I scrolled the page there for you. 👇)';
                result.after = () => runAction('scroll:' + topic.section, ans.tl);
            } else {
                result.next = [{ label: ans.tl ? 'Ipakita sa page' : 'Show me on the page', act: 'scroll:' + topic.section }, ...result.next];
            }
        }
        result.next = result.next.slice(0, 4);
        return result;
    }

    function reply(result) {
        const typing = showTyping();
        busy = true;
        sendBtn.disabled = true;
        setTimeout(() => {
            typing.remove();
            if (result.text) addMessage('assistant', result.text);
            if (result.next && result.next.length) showChips(result.next);
            if (result.after) result.after();
            busy = false;
            sendBtn.disabled = false;
            if (!panel.hidden) input.focus({ preventScroll: true });
        }, 400 + Math.min((result.text || '').length * 2, 600));
    }

    function send(text) {
        text = text.trim().slice(0, 800);
        if (!text || busy) return;
        suggestions.hidden = true;
        addMessage('user', text);
        input.value = '';
        reply(respond(text));
    }

    function handleChipAction(act, label) {
        if (busy) return;
        suggestions.hidden = true;
        addMessage('user', label);
        const tl = inquiry ? inquiry.tl : false;

        if (act === 'cancel-inquiry') {
            cancelInquiry();
            return reply({ text: cancelText(tl), next: FALLBACK.next });
        }
        if (act === 'send-mail' && lastSummary) {
            window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(lastSummary.subject)}&body=${encodeURIComponent(lastSummary.body)}`;
            return reply({ text: "Opening your email app with the message ready. Just press Send! If nothing opens, use \"Copy message\" and email it to " + EMAIL + '.', next: [{ label: 'Copy message', act: 'copy-summary' }, 'What projects has Charles built?'] });
        }
        if (act === 'copy-summary' && lastSummary) {
            copyText(lastSummary.body);
            return reply({ text: 'Copied! Paste it into an email to ' + EMAIL + '.', next: [{ label: 'Copy email', act: 'copy-email' }] });
        }
        if (act === 'inquiry') {
            return reply({ text: tl ? 'Sige, simulan natin!' : "Sure, let's start!", after: () => startInquiry(tl) });
        }
        const msgs = {
            'copy-email': 'Copied Charles\'s email to your clipboard: ' + EMAIL,
            cv: 'Downloading Charles\'s CV now. 📄',
            'theme:dark': 'Switched to dark mode. 🌙',
            'theme:light': 'Switched to light mode. ☀️',
        };
        let text = msgs[act] || '';
        if (act.startsWith('scroll:')) text = "Here you go! I scrolled the page there. 👇";
        reply({ text, after: () => { const extra = runAction(act, tl); if (extra) addMessage('assistant', extra); }, next: act.startsWith('scroll:') ? [] : FALLBACK.next });
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        send(input.value);
    });

    suggestions.addEventListener('click', (e) => {
        const chip = e.target.closest('button');
        if (!chip) return;
        if (chip.dataset.act) handleChipAction(chip.dataset.act, chip.textContent);
        else send(chip.textContent);
    });

    // exposed for quick testing in the browser console: chatAnswer("magkano website?")
    window.chatAnswer = (q) => findAnswer(q).text;
})();
