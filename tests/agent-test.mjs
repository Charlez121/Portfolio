// Accuracy test for the portfolio agent (chat-brain.js).
// Run:  node tests/agent-test.mjs        (add --all to print passing cases too)
// Each case: [visitor message, expected topic id (null = fallback), expected language ('en'|'tl', optional)]
import fs from 'node:fs';
import vm from 'node:vm';

const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../chat-brain.js', import.meta.url), 'utf8'), ctx);
const { findAnswer } = ctx.window.ChatBrain;

const CASES = [
    // greetings
    ['hi', 'greeting'], ['hello!', 'greeting'], ['hey there', 'greeting'], ['good morning', 'greeting'],
    ['kumusta', 'greeting', 'tl'], ['uy hello po', 'greeting', 'tl'], ['helo', 'greeting'], ['hii', 'greeting'],

    // about
    ['Who is Charles?', 'about'], ['who are you', 'bot'], ['tell me about him', 'about'], ['Tell me about Charles', 'about'],
    ['introduce yourself', 'about'], ['sino si charles?', 'about', 'tl'], ['what does charles do', 'about'],
    ['what is his background', 'about'], ['tungkol kay charles', 'about', 'tl'], ['who is the owner of this site', 'about'],

    // projects
    ['What projects has Charles built?', 'projects'], ['show me his projects', 'projects'], ['projects?', 'projects'],
    ['what has he made', 'projects'], ['can I see his work samples', 'projects'], ['portfolio projects', 'projects'],
    ['ano mga ginawa niya', 'projects', 'tl'], ['anong projects niya', 'projects', 'tl'], ['what did he build', 'projects'],
    ['projcts', 'projects'], ['his previous work', 'projects'], ['show his works', 'projects'],

    // urbn
    ['Tell me about URBN', 'urbn'], ['what is urbn', 'urbn'], ['urbn demo', 'urbn'], ['e-commerce project', 'urbn'],
    ['what was his role in urbn', 'urbn'], ['his thesis project', 'urbn'], ['the thrift shop website', 'urbn'],
    ['ano ang urbn', 'urbn', 'tl'], ['capstone', 'urbn'], ['was he the lead programmer', 'urbn'],

    // skills
    ["What's his tech stack?", 'skills'], ['what skills does he have', 'skills'], ['what languages does he know', 'skills'],
    ['tools he uses', 'skills'], ['what technologies', 'skills'], ['ano alam niya', 'skills', 'tl'],
    ['marunong ba siya mag code', 'skills', 'tl'], ['skils', 'skills'], ['what can he do', 'skills'],
    ['programming languages', 'skills'], ['does he know figma', 'skills'], ['does he use vs code', 'skills'],

    // react / frontend
    ['Does Charles know React?', 'react'], ['react?', 'react'], ['can he do frontend', 'react'], ['javascript experience', 'react'],
    ['is he good at css', 'react'], ['html and css', 'react'], ['marunong ba siya ng react', 'react', 'tl'], ['reactjs', 'react'],

    // backend
    ['What about backend?', 'backend'], ['does he know node.js', 'backend'], ['nodejs', 'backend'], ['express js', 'backend'],
    ['can he work with databases', 'backend'], ['mysql', 'backend'], ['can he build an api', 'backend'], ['sql joins', 'backend'],
    ['marunong ba siya ng database', 'backend', 'tl'], ['back end developer?', 'backend'],

    // java
    ['Does he know Java?', 'java'], ['java data structures', 'java'], ['binary search tree', 'java'], ['oop', 'java'],
    ['linked list project', 'java'], ['algorithms', 'java'], ['dfs and bfs', 'java'], ['marunong ba siya ng java', 'java', 'tl'],

    // services
    ['Can he build a website for my business?', 'services'], ['what services does he offer', 'services'], ['do you do freelance', 'services'],
    ['can he make a landing page', 'services'], ['can he build an online shop for me?', 'services'], ['booking system', 'services'],
    ['pwede ba magpagawa ng website para sa negosyo ko?', 'services', 'tl'], ['can he fix my website', 'services'],
    ['redesign my site', 'services'], ['gawan mo ako ng website pwede?', 'services', 'tl'], ['do you make websites', 'services'],
    ['website for my restaurant', 'services'], ['website for my small business', 'services'],

    // price
    ['How much does a website cost?', 'price'], ['magkano po pagawa ng website?', 'price', 'tl'], ['magkano', 'price', 'tl'],
    ['what are his rates', 'price'], ['pricing', 'price'], ['how much', 'price'], ['how much for an online shop website?', 'price'],
    ['is it expensive', 'price'], ['magkano singil mo', 'price', 'tl'], ['what is your rate per hour', 'price'],
    ['can i get the price list', 'price'], ['hm website', 'price'], ['mahal ba?', 'price', 'tl'], ['budget for a website', 'price'],

    // timeline
    ['How long does it take?', 'timeline'], ['gaano katagal gawin ang website?', 'timeline', 'tl'], ['how many days to finish', 'timeline'],
    ['can you finish in one week', 'timeline'], ['deadline is next month', 'timeline'], ['ilang araw matatapos', 'timeline', 'tl'],
    ['how fast can he build it', 'timeline'], ['turnaround time', 'timeline'],

    // hire
    ['Is he available for work?', 'hire'], ['are you open to work', 'hire'], ['is he looking for a job', 'hire'],
    ['we are hiring a junior developer', 'hire'], ['is he open for remote work', 'hire'], ['internship?', 'hire'],
    ['available ba siya', 'hire', 'tl'], ['can we hire him full time', 'hire'], ['naghahanap ba siya ng trabaho', 'hire', 'tl'],
    ['i am a recruiter', 'hire'], ['job opportunity', 'hire'],

    // contact
    ['How can I contact him?', 'contact'], ['email?', 'contact'], ['how to reach charles', 'contact'], ['contact info', 'contact'],
    ['paano ma-contact si charles', 'contact', 'tl'], ['what is his email', 'contact'], ['facebook account', 'contact'],
    ['tiktok?', 'contact'], ['can i message him', 'contact'], ['social media', 'contact'], ['paano siya makausap', 'contact', 'tl'],

    // phone
    ['what is his phone number', 'phone'], ["what's your contact number", 'phone'], ['cp number', 'phone', 'tl'],
    ['can i call him', 'phone'], ['viber?', 'phone'], ['whatsapp number', 'phone'], ['ano number mo', 'phone', 'tl'],

    // resume / cv
    ['Can I see his resume?', 'resume'], ['cv', 'resume'], ['curriculum vitae', 'resume'], ['where is his resume', 'resume'],
    ['download his CV', 'download-cv'], ['download resume', 'download-cv'], ['i-download ang cv', 'download-cv', 'tl'],

    // github
    ['github', 'github'], ['where is his code', 'github'], ['github link', 'github'], ['source code of urbn', 'github'],
    ['repo', 'github'],

    // education
    ['where does he study', 'education'], ['what school', 'education'], ['what is his degree', 'education'], ['is he a student', 'education'],
    ['saan siya nag-aaral', 'education', 'tl'], ['bsit?', 'education'], ['college', 'education'], ['did he graduate', 'education'],

    // experience
    ['Does he have work experience?', 'experience'], ['8exile', 'experience'], ['previous jobs', 'experience'],
    ['where has he worked', 'experience'], ['any experience?', 'experience'], ['may experience na ba siya', 'experience', 'tl'],

    // location
    ['Where is he from?', 'location'], ['where is he based', 'location'], ['taga saan siya', 'location', 'tl'],
    ['is he in the philippines', 'location'], ['location?', 'location'],

    // bot
    ['Are you a bot?', 'bot'], ['are you real', 'bot'], ['is this ai', 'bot'], ['tao ka ba', 'bot', 'tl'], ['are you chatgpt', 'bot'],

    // thanks
    ['thanks', 'thanks'], ['thank you!', 'thanks'], ['salamat po', 'thanks', 'tl'], ['ok thanks', 'thanks'], ['bye', 'thanks'],
    ['ty', 'thanks'], ['nice', 'thanks'],

    // commands
    ['I need a website', 'inquiry'], ['i want a website', 'inquiry'], ['start a project', 'inquiry'], ['get a quote', 'inquiry'],
    ['gusto ko magpagawa ng website', 'inquiry', 'tl'], ['i want to hire him for a website', 'inquiry'], ['magpapagawa ako ng website', 'inquiry', 'tl'],
    ['switch to dark mode', 'dark'], ['dark mode', 'dark'], ['turn the lights off', 'dark'], ['light mode please', 'light'],
    ['switch to light theme', 'light'], ['copy email', 'copy-email'], ['copy his email', 'copy-email'],

    // off-topic -> fallback
    ['What is the weather today?', null], ['who won the nba finals', null], ['asdfgh', null], ['what is 2+2', null],
    ['recommend a movie', null],
];


// Unseen phrasings: written after tuning on CASES, to check the agent generalizes.
const HOLDOUT = [
    ['good evening po', 'greeting', 'tl'], ['yo whats up', 'greeting'], ['hellooo', 'greeting'], ['musta', 'greeting', 'tl'],
    ['who is this guy', 'about'], ['can you introduce charles', 'about'], ['sino ba si charles rendora', 'about', 'tl'],
    ['what kind of projects has he done', 'projects'], ['any sample projects?', 'projects'], ['pakita mo projects niya', 'projects', 'tl'],
    ['what websites has he built', 'projects'], ['project list', 'projects'],
    ['what is the urbn website', 'urbn'], ['link to the urbn demo', 'urbn'], ['what did he do in urbn', 'urbn'],
    ['what tech does he use', 'skills'], ['his skillset', 'skills'], ['anong tools gamit niya', 'skills', 'tl'],
    ['is he familiar with git', 'skills'], ['what frameworks does he know', 'skills'],
    ['react developer?', 'react'], ['does he do ui', 'react'], ['can he make responsive websites', 'react'],
    ['is he a backend dev', 'backend'], ['does he know express', 'backend'], ['crud operations', 'backend'], ['node js experience', 'backend'],
    ['java oop experience', 'java'], ['heap priority queue', 'java'], ['did he study data structures', 'java'],
    ['i run a bakery, can he make me a site', 'services'], ['do you accept freelance projects', 'services'],
    ['can he build a booking website for my salon', 'services'], ['gawa ka ng website para sa shop ko', 'services', 'tl'],
    ['how much is a landing page', 'price'], ['whats the price', 'price'], ['how much do you charge', 'price'],
    ['magkano po ang rate niyo', 'price', 'tl'], ['what is the cost of an online shop', 'price'],
    ['how many weeks to build a website', 'timeline'], ['when can you finish', 'timeline'], ['kailan matatapos ang website', 'timeline', 'tl'],
    ['is he open for a job', 'hire'], ['we want to hire you', 'hire'], ['looking for a junior web developer', 'hire'],
    ['open ka ba sa trabaho', 'hire', 'tl'], ['is he available for freelance', 'hire'],
    ['how do i get in touch', 'contact'], ['send him a message', 'contact'], ['his email address', 'contact'],
    ['paano ko siya ma-email', 'contact', 'tl'],
    ['his number please', 'phone'], ['can i text him', 'phone'], ['mobile number', 'phone'],
    ['his resume please', 'resume'], ['do you have a cv', 'resume'], ['download your cv', 'download-cv'],
    ['github profile', 'github'], ['can i see the source code', 'github'],
    ['which school does he go to', 'education'], ['is he still studying', 'education'], ['what course', 'education'],
    ['has he worked anywhere', 'experience'], ['work history', 'experience'], ['customer support experience', 'experience'],
    ['where in the philippines', 'location'], ['is he from manila', 'location'], ['where do you live', 'location'],
    ['am i talking to a bot', 'bot'], ['is this a real person', 'bot'],
    ['thanks a lot', 'thanks'], ['ok noted', 'thanks'], ['great thank you', 'thanks'], ['salamat', 'thanks', 'tl'],
    ['i would like to get a website made', 'inquiry'], ['can i get a quote for a website', 'inquiry'],
    ['night mode', 'dark'], ['make it light again', 'light'], ['copy the email please', 'copy-email'],
    ['how to cook adobo', null], ['tell me a joke', null], ['what is bitcoin price', null],
];

// Final exam: written last and scored once before its fixes (55/60 at first).
const EXAM = [
 ['hey charles', 'greeting'], ['good afternoon!', 'greeting'], ['hello po kuya', 'greeting', 'tl'],
 ['who exactly is charles rendora', 'about'], ['what is he about', 'about'], ['short intro about him please', 'about'],
 ['can you show me what he built', 'projects'], ['examples of his work', 'projects'], ['mga project mo', 'projects', 'tl'],
 ['is urbn a real store', 'urbn'], ['who designed urbn', 'urbn'], ['urbn github', 'github'],
 ['what programming skills does he have', 'skills'], ['does he know python', 'skills'], ['what tools does charles use', 'skills'],
 ['can he do react projects', 'react'], ['frontend developer?', 'react'], ['is he good at javascript', 'react'],
 ['does he know mysql workbench', 'skills'], ['database design', 'backend'], ['can he build a rest api', 'backend'],
 ['what java projects', 'java'], ['tell me about his data structures work', 'java'],
 ['i need someone to build my restaurant website', 'services'], ['can he redesign my old website', 'services'],
 ['pagawa naman ng website sa business ko', 'services', 'tl'],
 ['what is his rate for a website', 'price'], ['how much would a 5 page website cost', 'price'], ['price range po', 'price', 'tl'],
 ['how long for an online shop', 'timeline'], ['can it be done in 3 days', 'timeline'],
 ['are you available for a part time job', 'hire'], ['is charles open to opportunities', 'hire'], ['we have a job opening for you', 'hire'],
 ['whats the best way to contact charles', 'contact'], ['where can i email him', 'contact'], ['his facebook', 'contact'],
 ['can i have his phone number', 'phone'], ['viber number po', 'phone', 'tl'],
 ['where can i find his resume', 'resume'], ['send me the cv', 'resume'],
 ['link to his github', 'github'], ['what college', 'education'], ['what year is he in college', 'education'],
 ['did he have a job before', 'experience'], ['what did he do at 8exile', 'experience'],
 ['which city is he in', 'location'], ['is he based in qc', 'location'],
 ['is this chatbot ai', 'bot'], ['are you charles?', 'bot'],
 ['thank u so much', 'thanks'], ['okay bye', 'thanks'],
 ['i want to start a project with him', 'inquiry'], ['request a quote please', 'inquiry'],
 ['enable dark mode', 'dark'], ['switch back to light', 'light'], ['copy his email address', 'copy-email'],
 ['what is the capital of japan', null], ['play a song', null], ['who is the president', null],
];

function score(name, cases) {
    let pass = 0;
    const fails = [];
    for (const [msg, expected, lang] of cases) {
        const ans = findAnswer(msg);
        const got = ans.topic.id || null;
        const gotLang = ans.tl ? 'tl' : 'en';
        const ok = got === expected && (!lang || lang === gotLang);
        if (ok) pass++;
        else fails.push(`  ✗ "${msg}"  expected ${expected}${lang ? '/' + lang : ''}, got ${got}/${gotLang}`);
        if (ok && process.argv.includes('--all')) console.log(`  ✓ "${msg}" -> ${got}/${gotLang}`);
    }
    console.log(`\n${name}`);
    if (fails.length) console.log(fails.join('\n'));
    console.log(`${pass}/${cases.length} correct (${((pass / cases.length) * 100).toFixed(1)}%)`);
    return fails.length;
}

const failed = score('Training set', CASES) + score('Unseen set', HOLDOUT) + score('Final exam', EXAM);
process.exitCode = failed ? 1 : 0;
