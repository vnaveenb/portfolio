/* Three axonometric studies for the featured projects. */
function layer(y, color, face) {
    return `<g transform="translate(180 ${y})">
        <path d="M-82 0 0 -42 82 0v10L0 53 -82 10Z" fill="currentColor"/>
        <path d="M0 43 82 0v10L0 53Z" fill="#faf9f6"/>
        <path d="M-82 0 0 -42 82 0 0 43Z" fill="${color}"/>
        <g transform="matrix(1 .52 -1 .52 0 0)">${face}</g>
    </g>`;
}

const builder = `
    <path d="M98 55v110m164-110v110M180 18v176" stroke-dasharray="3 5"/>
    ${layer(142, '#fffdf7', '<path d="M-27 24h48M-27 14h35M-27 4h50"/>')}
    ${layer(104, '#ff5a24', '<rect x="-29" y="-29" width="58" height="58" fill="none"/>')}
    ${layer(66, '#fffdf7', '<path d="M-13-12-26 0l13 12m26-24L26 0 13 12M6-20-6 20" stroke-width="4"/>')}
    <path d="M97 93 61 112v33l23 12M263 98l39 21v-35l-26-13" stroke-dasharray="4 4"/>
    <circle cx="84" cy="157" r="4" fill="currentColor"/><circle cx="276" cy="71" r="4" fill="#ff5a24"/>`;

function cylinder(x,y,fill) {
    return `<g transform="translate(${x} ${y})">
        <path d="M-53 0v20a53 25 0 0 0 106 0V0" fill="${fill}"/>
        <path d="M-48 11v16m5-11v17m6-14v18m6-16v18m6-15v17m6-16v17m6-16v17"/>
        <ellipse rx="53" ry="25" fill="#fffdf7"/>
        <circle cx="34" cy="28" r="3" fill="currentColor"/>
    </g>`;
}

const query = `
    <path d="m30 131 72 37 97-50m18-36 76 40 42-23m-192 73 45 24 110-57M125 50 73 77l-34-18" stroke-dasharray="4 4"/>
    <circle cx="30" cy="131" r="4" fill="currentColor"/><circle cx="335" cy="99" r="4" fill="currentColor"/>
    ${cylinder(157,126,'#fffdf7')}
    ${cylinder(157,86,'#ff5a24')}
    ${cylinder(157,46,'#fffdf7')}
    <ellipse cx="157" cy="46" rx="30" ry="13" stroke-dasharray="4 3"/>
    <g transform="translate(234 110) rotate(-28)">
        <path d="M-42 0a42 42 0 1 0 84 0A42 42 0 0 0-42 0M-32 0a32 32 0 1 0 64 0A32 32 0 0 0-32 0" fill-rule="evenodd" fill="#fffdf7" stroke-width="2.5"/>
        <rect x="-6" y="42" width="12" height="52" rx="6" fill="currentColor"/>
    </g>`;

const documents = `
    <path d="M49 120 170 185 307 113M148 33 61 79v27m230-14 32 17-32 18" stroke-dasharray="4 4"/>
    <circle cx="49" cy="120" r="4" fill="currentColor"/><circle cx="291" cy="127" r="4" fill="#ff5a24"/>
    ${[0,1,2].map(i => `<g transform="matrix(1 .5 0 1 ${155-30*i} ${12+16*i})">
        <path d="M0 0h106v92H0Z" fill="${i===1?'#ff5a24':'#fffdf7'}"/>
        <path d="M0 0v92h106v4H-4V2Z" fill="currentColor"/>
        <path d="M0 18h106M14 33h75M14 46h58M14 59h70M14 72h44"/>
        <circle cx="10" cy="9" r="2" fill="currentColor"/><circle cx="19" cy="9" r="2"/>
    </g>`).join('')}
    <g transform="matrix(1 -.48 0 1 224 140)">
        <circle r="35" cx="5" cy="2" fill="currentColor"/>
        <circle r="35" fill="#ff5a24"/>
        <path d="m-15 0 10 11 21-23" stroke-width="5"/>
    </g>`;

function figure(id) {
    const art = { 'agentic-app-builder': builder, 'data-query-agent': query, 'rag-fastapi-stack-chatbot': documents };
    return `<svg viewBox="0 0 360 210" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${art[id] || ''}</svg>`;
}

module.exports = figure;
