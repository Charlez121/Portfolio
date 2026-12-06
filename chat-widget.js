// Free portfolio chat assistant — runs entirely in the browser.
// No API, no key, no cost: it matches keywords in the visitor's question
// and answers from the facts below (English or Taglish).
(function () {
    const EMAIL = 'rendoracharles@gmail.com';

    // Each topic: keywords (English + Taglish), an English and a Taglish answer,
    // and follow-up suggestions. Longer/more specific keywords score higher.
    const TOPICS = [
        {
            id: 'greeting',
            keys: ['hi', 'hello', 'hey', 'yo', 'good morning', 'good afternoon', 'good evening', 'kumusta', 'kamusta', 'musta', 'uy', 'hoy', 'sup'],
            en: "Hi! 👋 I'm Charles's assistant. Ask me about his projects, skills, services or how to contact him.",
            tl: "Hello! 👋 Ako ang assistant ni Charles. Pwede mo akong tanungin tungkol sa projects, skills, services, o paano siya ma-contact.",
            next: ['What projects has Charles built?', "What's his tech stack?", 'How can I contact him?'],
        },
        {
            id: 'about',
            keys: ['who is', 'who is charles', 'about charles', 'about him', 'tell me about him', 'tell me about charles', 'introduce', 'introduction', 'background', 'sino si', 'sino si charles', 'tungkol kay charles'],
            en: "Charles Q. Rendora is a Junior Full-Stack Web Developer and Junior Software Engineer from Quezon City, Philippines. He's a BSIT student at STI College Novaliches who builds simple, reliable and practical web apps, from React frontends to Node.js and MySQL backends.",
            tl: "Si Charles Q. Rendora ay Junior Full-Stack Web Developer at Junior Software Engineer from Quezon City. BSIT student siya sa STI College Novaliches at gumagawa ng simple, reliable at practical na web apps, from React frontend hanggang Node.js at MySQL backend.",
            next: ['What projects has Charles built?', "What's his tech stack?", 'Is he available for work?'],
        },
        {
            id: 'projects',
            keys: ['project', 'projects', 'portfolio work', 'built', 'build', 'made', 'work samples', 'sample', 'samples', 'ginawa', 'gawa', 'proyekto'],
            en: "Charles's main projects:\n• URBN — a full-stack e-commerce site (he was Lead Programmer) built with React, Node.js and MySQL.\n• This portfolio — HTML, CSS and JavaScript with dark mode and animations.\n• Java data structures — linked list playlist, binary search tree and heap priority queue.\nYou can see them in the Work section above.",
            tl: "Ito ang main projects ni Charles:\n• URBN — full-stack e-commerce website (siya ang Lead Programmer) gamit ang React, Node.js at MySQL.\n• Itong portfolio — HTML, CSS at JavaScript, may dark mode at animations.\n• Java data structures — linked list playlist, binary search tree at heap priority queue.\nMakikita mo sila sa Work section sa taas.",
            next: ['Tell me about URBN', "What's his tech stack?", 'Can he build a website for my business?'],
        },
        {
            id: 'urbn',
            keys: ['urbn', 'urban', 'e-commerce', 'ecommerce', 'thrift', 'thesis', 'lead programmer', 'capstone'],
            en: "URBN is a full-stack e-commerce website for an urban-fashion thrift shop. Charles was the Lead Programmer: he designed the UI in Figma, built the frontend in React and the backend in Node.js with a MySQL database, and connected them into one working app. Demo: https://urbn-thrift.vercel.app",
            tl: "Ang URBN ay full-stack e-commerce website para sa urban-fashion thrift shop. Si Charles ang Lead Programmer: siya ang nag-design ng UI sa Figma, gumawa ng frontend sa React at backend sa Node.js na may MySQL database. Demo: https://urbn-thrift.vercel.app",
            next: ['What other projects has he built?', 'Can he build an online shop for me?', 'How can I contact him?'],
        },
        {
            id: 'skills',
            keys: ['skill', 'skills', 'stack', 'tech', 'technology', 'technologies', 'language', 'languages', 'tools', 'framework', 'know', 'alam', 'marunong', 'kaya niya'],
            en: "Charles's stack:\n• Frontend: React, JavaScript (ES6+), HTML & CSS\n• Backend: Node.js, Express.js, MySQL & SQL\n• Programming: Java (OOP) and data structures\n• Tools: Git & GitHub, VS Code, Figma, MySQL Workbench",
            tl: "Ito ang stack ni Charles:\n• Frontend: React, JavaScript (ES6+), HTML & CSS\n• Backend: Node.js, Express.js, MySQL & SQL\n• Programming: Java (OOP) at data structures\n• Tools: Git & GitHub, VS Code, Figma, MySQL Workbench",
            next: ['What projects has Charles built?', 'Does he know React?', 'Is he available for work?'],
        },
        {
            id: 'react',
            keys: ['react', 'frontend', 'front-end', 'front end', 'javascript', 'js', 'html', 'css', 'ui'],
            en: "Yes! Charles builds frontends with React, JavaScript (ES6+), HTML and CSS: responsive layouts, Flexbox, Grid and animations. He used React for the URBN e-commerce site.",
            tl: "Oo! Gumagawa si Charles ng frontend gamit ang React, JavaScript, HTML at CSS: responsive, Flexbox, Grid at animations. React ang ginamit niya sa URBN e-commerce site.",
            next: ['What about backend?', 'Tell me about URBN', 'How can I contact him?'],
        },
        {
            id: 'backend',
            keys: ['backend', 'back-end', 'back end', 'node', 'nodejs', 'node.js', 'express', 'api', 'apis', 'server', 'mysql', 'sql', 'database', 'databases', 'db'],
            en: "On the backend, Charles uses Node.js and Express.js with MySQL (queries, joins and CRUD operations). He connected a React frontend, Node.js backend and MySQL database in URBN.",
            tl: "Sa backend, Node.js at Express.js ang gamit ni Charles, with MySQL (queries, joins, CRUD). Pinagdugtong niya ang React frontend, Node.js backend at MySQL database sa URBN.",
            next: ['Does he know Java?', 'Tell me about URBN', 'Is he available for work?'],
        },
        {
            id: 'java',
            keys: ['java', 'oop', 'object oriented', 'data structure', 'data structures', 'linked list', 'binary search tree', 'bst', 'bfs', 'dfs', 'heap', 'algorithm', 'algorithms'],
            en: "Charles knows Java OOP (constructors, encapsulation, inheritance, method overloading) and has implemented a singly linked list, a binary search tree, DFS/BFS graph traversal and a heap-based priority queue in Java.",
            tl: "Marunong si Charles ng Java OOP (constructors, encapsulation, inheritance, method overloading) at nakagawa na siya ng linked list, binary search tree, DFS/BFS at heap-based priority queue sa Java.",
            next: ["What's his full tech stack?", 'What projects has Charles built?', 'How can I contact him?'],
        },
        {
            id: 'services',
            keys: ['website', 'web site', 'site', 'online shop', 'shop', 'store', 'business', 'services', 'service', 'offer', 'freelance', 'client', 'landing page', 'booking', 'my shop', 'my store', 'negosyo', 'pagawa', 'magpagawa', 'gawan', 'pwede ba', 'puwede'],
            en: "Yes! Charles builds websites for businesses and individuals:\n• Business and portfolio websites\n• Landing pages\n• Online shops and product catalogs\n• Booking or small database-backed web apps\n• Fixing or redesigning existing websites\nEmail him at " + EMAIL + " with what you need.",
            tl: "Oo, pwede! Gumagawa si Charles ng websites para sa business at personal:\n• Business at portfolio websites\n• Landing pages\n• Online shop at product catalog\n• Booking o maliit na web app na may database\n• Ayos o redesign ng lumang website\nI-email mo siya sa " + EMAIL + " kung ano ang kailangan mo.",
            next: ['How much does a website cost?', 'How long does it take?', 'How can I contact him?'],
        },
        {
            id: 'price',
            weight: 2.5, // specific question: wins over general topics like 'website'
            keys: ['price', 'prices', 'pricing', 'cost', 'costs', 'rate', 'rates', 'how much', 'budget', 'quote', 'fee', 'magkano', 'presyo', 'bayad', 'singil', 'mahal', 'mura'],
            en: "The price depends on what you need (number of pages, features like a cart or booking, and the deadline). Send Charles a short description of your project at " + EMAIL + " and he'll give you a quote.",
            tl: "Depende sa kailangan mo ang presyo (ilang pages, features gaya ng cart o booking, at deadline). I-email mo lang kay Charles ang details ng project mo sa " + EMAIL + " para mabigyan ka niya ng quote.",
            next: ['What services does he offer?', 'How long does it take?', 'How can I contact him?'],
        },
        {
            id: 'timeline',
            weight: 2.5, // specific question: wins over general topics like 'website'
            keys: ['how long', 'timeline', 'deadline', 'days', 'weeks', 'gaano katagal', 'tagal', 'kailan matatapos', 'ilang araw'],
            en: "It depends on the size: a simple landing page can take a few days, a multi-page business site a week or more, and systems with a database (shops, bookings) longer. Email Charles at " + EMAIL + " with your deadline.",
            tl: "Depende sa laki: ang simple landing page ay ilang araw lang, ang business website na maraming pages ay mga isang linggo o higit pa, at mas matagal ang may database (shop, booking). I-email si Charles sa " + EMAIL + " kasama ang deadline mo.",
            next: ['How much does a website cost?', 'How can I contact him?'],
        },
        {
            id: 'hire',
            keys: ['hire', 'hiring', 'job', 'jobs', 'available', 'availability', 'open to work', 'remote', 'full time', 'full-time', 'part time', 'part-time', 'internship', 'intern', 'role', 'position', 'opening', 'trabaho', 'available ba'],
            en: "Yes, Charles is open to junior developer roles (on-site in Metro Manila or remote) and freelance website projects. You can download his CV with the Resume button at the top, or email him at " + EMAIL + ".",
            tl: "Oo, open si Charles sa junior developer roles (on-site sa Metro Manila o remote) at freelance website projects. Pwede mong i-download ang CV niya sa Resume button sa taas, o i-email siya sa " + EMAIL + ".",
            next: ['Can I see his resume?', "What's his tech stack?", 'How can I contact him?'],
        },
        {
            id: 'contact',
            keys: ['contact', 'email', 'e-mail', 'reach', 'message', 'talk', 'connect', 'inquire', 'inquiry', 'get in touch', 'social', 'facebook', 'tiktok', 'paano ma-contact', 'paano makausap', 'makausap', 'kontak', 'i-message'],
            en: "You can reach Charles by email at " + EMAIL + " (that's the best way). He's also on GitHub: github.com/Charlez121. Links to his Facebook and TikTok are in the Contact section below.",
            tl: "Pinakamabilis kay Charles sa email: " + EMAIL + ". Nasa GitHub din siya: github.com/Charlez121. Nasa Contact section sa baba ang Facebook at TikTok niya.",
            next: ['Can I see his resume?', 'What services does he offer?'],
        },
        {
            id: 'phone',
            weight: 2.5, // specific question: wins over general topics like 'website'
            keys: ['phone', 'number', 'cellphone', 'mobile number', 'contact number', 'call', 'viber', 'whatsapp', 'numero', 'cp'],
            en: "Charles doesn't share his phone number publicly. Please email him at " + EMAIL + " and he can share other contact details from there.",
            tl: "Hindi pinopost ni Charles ang phone number niya publicly. I-email mo na lang siya sa " + EMAIL + " at doon na kayo mag-usap.",
            next: ['How can I contact him?'],
        },
        {
            id: 'resume',
            keys: ['resume', 'cv', 'curriculum'],
            en: "You can download Charles's CV with the \"Resume\" button at the top of the page, or the \"Download my CV\" button in the Contact section.",
            tl: "Pwede mong i-download ang CV ni Charles sa \"Resume\" button sa taas ng page, o sa \"Download my CV\" button sa Contact section.",
            next: ['Is he available for work?', 'How can I contact him?'],
        },
        {
            id: 'github',
            keys: ['github', 'git', 'repo', 'repository', 'source code', 'code'],
            en: "Charles's GitHub is github.com/Charlez121, where you can find the code for URBN and this portfolio.",
            tl: "Ang GitHub ni Charles ay github.com/Charlez121. Nandoon ang code ng URBN at nitong portfolio.",
            next: ['Tell me about URBN', 'How can I contact him?'],
        },
        {
            id: 'education',
            keys: ['education', 'school', 'college', 'university', 'study', 'studies', 'degree', 'bsit', 'sti', 'graduate', 'student', 'nag-aaral', 'aral', 'paaralan'],
            en: "Charles is taking a Bachelor of Science in Information Technology (BSIT) at STI College Novaliches.",
            tl: "Nag-aaral si Charles ng Bachelor of Science in Information Technology (BSIT) sa STI College Novaliches.",
            next: ['Does he have work experience?', 'What projects has Charles built?'],
        },
        {
            id: 'experience',
            keys: ['experience', 'work experience', 'worked', 'employment', 'company', '8exile', 'exile', 'karanasan'],
            en: "In 2022 Charles worked at 8Exile as Gamer / Customer Support, handling day-to-day operations of an online platform: monitoring the site, supporting customers, updating content and reporting issues. He was also Lead Programmer on the URBN project.",
            tl: "Noong 2022, nag-work si Charles sa 8Exile bilang Gamer / Customer Support: nag-monitor ng site, tumulong sa customers, nag-update ng content at nag-report ng issues. Siya rin ang Lead Programmer ng URBN project.",
            next: ['What projects has Charles built?', 'Is he available for work?'],
        },
        {
            id: 'location',
            keys: ['where', 'location', 'located', 'based', 'live', 'city', 'philippines', 'saan', 'taga saan', 'nakatira'],
            en: "Charles is based in Quezon City, Philippines, and is open to remote work.",
            tl: "Taga-Quezon City, Philippines si Charles, at open din siya sa remote work.",
            next: ['Is he available for work?', 'How can I contact him?'],
        },
        {
            id: 'bot',
            keys: ['are you real', 'are you ai', 'are you a bot', 'bot', 'robot', 'human', 'chatgpt', 'ai', 'tao ka ba', 'totoo ka'],
            en: "I'm a simple automated assistant on Charles's website, not Charles himself. For anything important, email him at " + EMAIL + ".",
            tl: "Simple automated assistant lang ako sa website ni Charles, hindi ako si Charles. Para sa importanteng bagay, i-email mo siya sa " + EMAIL + ".",
            next: ['How can I contact him?', 'What projects has Charles built?'],
        },
        {
            id: 'thanks',
            keys: ['thanks', 'thank you', 'thank u', 'ty', 'tnx', 'salamat', 'maraming salamat', 'ok', 'okay', 'cool', 'nice', 'great', 'sige', 'bye', 'goodbye'],
            en: "You're welcome! 😊 If you have a project or an opening, email Charles at " + EMAIL + ".",
            tl: "Walang anuman! 😊 Kung may project o job opening ka, i-email mo lang si Charles sa " + EMAIL + ".",
            next: ['What projects has Charles built?', 'Can he build a website for my business?'],
        },
    ];

    const FALLBACK = {
        en: "Sorry, I'm not sure about that one. I can tell you about Charles's projects, skills, services, availability or contact details. For anything else, email him at " + EMAIL + ".",
        tl: "Pasensya, hindi ko sigurado 'yan. Pwede kitang sagutin tungkol sa projects, skills, services, availability o contact ni Charles. Para sa iba pa, i-email mo siya sa " + EMAIL + ".",
        next: ['What projects has Charles built?', "What's his tech stack?", 'How can I contact him?'],
    };

    // Common Filipino words: if the visitor uses them, answer in Taglish.
    const TAGALOG = ['ako', 'ikaw', 'ka', 'ba', 'po', 'opo', 'ang', 'ng', 'mga', 'sa', 'si', 'ni', 'niya', 'siya', 'ano', 'paano', 'saan', 'sino', 'kailan', 'bakit', 'magkano', 'pwede', 'puwede', 'gusto', 'kailangan', 'meron', 'wala', 'hindi', 'oo', 'naman', 'lang', 'din', 'rin', 'yung', 'kayo', 'namin', 'natin', 'kumusta', 'kamusta', 'salamat', 'pagawa', 'magpagawa', 'negosyo', 'gaano', 'katagal', 'gawin', 'ko', 'mo', 'ito', 'yan', 'iyan', 'ninyo', 'nyo', 'kayang', 'paki', 'pano'];

    function normalize(text) {
        return ' ' + text.toLowerCase().replace(/[^a-z0-9.\-\s]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
    }

    function isTagalog(norm) {
        let n = 0;
        for (const w of TAGALOG) if (norm.includes(' ' + w + ' ')) n++;
        return n >= 2 || / (magkano|paano|pano|pwede|puwede|kumusta|kamusta|salamat|pagawa|negosyo|sino|saan|gaano|katagal) /.test(norm);
    }

    function findAnswer(text) {
        const norm = normalize(text);
        let best = null;
        let bestScore = 0;
        for (const topic of TOPICS) {
            let score = 0;
            for (const key of topic.keys) {
                // whole-word / whole-phrase match; longer phrases count more
                if (norm.includes(' ' + key + ' ')) score += key.split(' ').length * 2 + key.length / 10;
            }
            score *= topic.weight || 1;
            if (score > bestScore) {
                bestScore = score;
                best = topic;
            }
        }
        const topic = best || FALLBACK;
        return { text: isTagalog(norm) ? topic.tl : topic.en, next: topic.next || FALLBACK.next };
    }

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
        input.focus();
    }

    function closeChat() {
        panel.hidden = true;
        launcher.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('chat-open');
        launcher.focus();
    }

    launcher.addEventListener('click', () => (panel.hidden ? openChat() : closeChat()));
    closeBtn.addEventListener('click', closeChat);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !panel.hidden) closeChat();
    });

    function addMessage(role, text) {
        const bubble = document.createElement('div');
        bubble.className = `chat-msg chat-msg--${role}`;
        bubble.textContent = text; // textContent: never inject HTML from user input
        log.appendChild(bubble);
        log.scrollTop = log.scrollHeight;
    }

    function showSuggestions(list) {
        suggestions.replaceChildren(...list.map((q) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.textContent = q;
            return b;
        }));
        suggestions.hidden = false;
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

    function send(text) {
        text = text.trim().slice(0, 800);
        if (!text || busy) return;
        busy = true;
        sendBtn.disabled = true;
        suggestions.hidden = true;
        addMessage('user', text);
        input.value = '';

        const answer = findAnswer(text);
        const typing = showTyping();
        // short "typing" pause so the reply feels natural
        setTimeout(() => {
            typing.remove();
            addMessage('assistant', answer.text);
            showSuggestions(answer.next);
            busy = false;
            sendBtn.disabled = false;
            input.focus();
        }, 450 + Math.min(answer.text.length * 3, 700));
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        send(input.value);
    });

    suggestions.addEventListener('click', (e) => {
        const chip = e.target.closest('button');
        if (chip) send(chip.textContent);
    });

    // exposed for quick testing in the browser console: chatAnswer("magkano website?")
    window.chatAnswer = (q) => findAnswer(q).text;
})();
