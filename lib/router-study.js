// Original isometric illustration. Both routes are present in the HTML so the
// diagram still explains the fallback when scripting or motion is disabled.
function server(x, y, role, name) {
    return `<g transform="translate(${x} ${y})" class="node ${role}">
        <g class="server">
            ${[18, 0, -18].map(y => `<g transform="translate(0 ${y})">
                <path d="M-46 0 0 23 46 0v14L0 37l-46-23Z" fill="#20211e"/>
                <path d="M0 23 46 0v14L0 37Z" fill="#fffdf7"/>
                <path d="M-46 0 0-23 46 0 0 23Z" class="lid"/>
                <path d="M-38 11l21 10" stroke="#fffdf7" stroke-width="2"/>
                <circle r="2.5" cx="9" cy="26" class="led"/>
                <path d="M25 15v5m5-8v5m5-8v5"/>
            </g>`).join('')}
            <path d="m-11-19 9 5 15-8" class="success" stroke-width="3.5"/>
            <path d="m-12-24 24 12m0-12-24 12" class="fault" stroke-width="3.5"/>
        </g>
        <text x="67" y="1">${name}</text>
        <text x="67" y="21" class="normal note">${role === 'primary-node' ? 'Answered' : 'Standby'}</text>
        <text x="67" y="21" class="failed note">${role === 'primary-node' ? 'Timed out' : 'Answered'}</text>
    </g>`;
}

function routerStudy() {
    return `<figure class="routing" aria-label="Model routing simulation">
        <div class="simulation-top">
            <span class="mono">Simulation</span>
            <button type="button" class="fault-toggle" hidden>
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">
                    <path class="normal" d="M12 1 3 12h6l-1 7 9-11h-6z"/>
                    <path class="failed" d="M3 4v5h5M3 9a7 7 0 1 1 2 6"/>
                </svg>
                <span class="normal">Simulate timeout</span><span class="failed">Reset simulation</span>
            </button>
        </div>
        <svg class="routing-figure" viewBox="0 0 500 250" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.6" aria-hidden="true">
            <g class="connections">
                <path d="M37 124H160" class="request-path"/>
                <path d="M159 124h40q12 0 21-9l46-46q9-9 22-9h58" pathLength="100" class="wire to-primary"/>
                <path d="M159 124h40q12 0 21 9l46 46q9 9 22 9h58" pathLength="100" class="wire to-backup"/>
                <path class="normal" d="m266 61 8 4-2 9" stroke-width="2.6"/>
                <path class="failed" d="m266 187 8-4-2-9" stroke-width="2.6"/>
            </g>
            <g transform="translate(37 124)">
                <circle r="14" fill="#fffdf7"/>
                <path d="M-6 0H6M0-6l6 6-6 6" stroke-width="2.5"/>
                <text x="0" y="42" text-anchor="middle">Input</text>
            </g>
            <g transform="translate(150 119)">
                <path d="M-48 0 0 25 48 0v16L0 41l-48-25Z" fill="currentColor"/>
                <path d="M0 25 48 0v16L0 41Z" fill="#fffdf7"/>
                <path d="M-48 0 0-25 48 0 0 25Z" fill="#ff6028"/>
                <path d="m-16 8 15-8h22M-1 0v-11m-6 3 6-3 6 3m9 4 7 4-7 4" stroke-width="2.7"/>
                <path d="m-38 12 19 10" stroke="#fffdf7" stroke-width="2"/>
                <circle cx="10" cy="28" r="2.6" fill="#ff6028"/>
                <text x="0" y="69" text-anchor="middle">Router</text>
            </g>
            ${server(341, 54, 'primary-node', 'Primary')}
            ${server(341, 182, 'backup-node', 'Backup')}
        </svg>
        <figcaption role="status">
            <span class="normal">The primary model answers the request.</span>
            <span class="failed">The primary timed out. The router retried with the backup model.</span>
        </figcaption>
    </figure>`;
}

module.exports = routerStudy;
