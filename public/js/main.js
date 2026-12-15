const root = document.documentElement;
const theme = document.querySelector('.theme');
const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#nav');

theme.hidden = false;
theme.setAttribute('aria-pressed', root.dataset.theme === 'dark');
theme.addEventListener('click', () => {
    const dark = root.dataset.theme !== 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    theme.setAttribute('aria-pressed', dark);
    try { localStorage.setItem('theme', root.dataset.theme); } catch { /* Private browsing */ }
});

function toggleMenu(open) {
    menu.setAttribute('aria-expanded', open);
    nav.classList.toggle('open', open);
    if (open) nav.querySelector('a').focus({preventScroll: true});
}
menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
    if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
        toggleMenu(false);
        menu.focus();
    }
});
document.querySelector('.navigation').addEventListener('focusout', event => {
    // A tap can blur a link before dispatching its click. Outside clicks close the menu above.
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) toggleMenu(false);
});

const time = document.querySelector('.time');
if (time) {
    const clock = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit',
    });
    const tick = () => { time.textContent = clock.format(new Date()) + ' IST'; };
    tick();
    setInterval(tick, 15000);
}

// Opening a shared project URL should also reveal its engineering notes.
function revealSection() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target) return;
    const details = target.matches('details') ? target : target.querySelector(':scope:is(.project-entry,.spotlight) details');
    if (details && !details.open) {
        details.open = true;
        target.scrollIntoView({behavior:'instant'});
    }
}
revealSection();
window.addEventListener('hashchange', revealSection);

const simulation = document.querySelector('.routing');
if (simulation) {
    const button = simulation.querySelector('.fault-toggle');
    button.hidden = false;
    button.addEventListener('click', () => simulation.classList.toggle('timeout'));
}

if (document.querySelector('#projects')) {
    const sections = [document.querySelector('#projects'), document.querySelector('#experience')];
    let activeIndex;
    const links = [...nav.querySelectorAll('a')];
    function updateNav() {
        const index = sections.filter(section => section.getBoundingClientRect().top < innerHeight * .35).length;
        if (index === activeIndex) return;
        activeIndex = index;
        links.forEach((link,i) => {
            if (index === i) link.setAttribute('aria-current','location');
            else link.removeAttribute('aria-current');
        });
    }
    updateNav();
    window.addEventListener('scroll', updateNav, { passive: true });
}

const copy = document.querySelector('.email button');
if (navigator.clipboard) {
    copy.hidden = false;
    let timeout;
    copy.addEventListener('click', async () => {
        const status = copy.nextElementSibling;
        try {
            await navigator.clipboard.writeText(copy.previousElementSibling.textContent.trim());
            status.textContent = 'Copied';
            copy.classList.add('copied');
        } catch {
            status.textContent = 'Select the address to copy it';
        }
        clearTimeout(timeout);
        timeout = setTimeout(() => {
            status.textContent = '';
            copy.classList.remove('copied');
        }, 2400);
    });
}
