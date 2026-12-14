const india = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
});

function dateLabel(date) {
    return new Date(date).toLocaleDateString('en-GB', {
        timeZone: 'UTC', year: 'numeric', month: 'short',
        day: date.length === 10 ? 'numeric' : undefined,
    });
}

// Work dates are local calendar dates. The final day of a job is inclusive.
function career(profile, now = new Date()) {
    const today = india.format(now);
    const roles = profile.experience.map(role => ({
        ...role,
        upcoming: role.start > today,
        current: role.start <= today && (!role.end || today <= role.end),
    }));
    const current = roles.find(role => role.current);
    const next = roles.findLast(role => role.upcoming);
    return { roles, current, next, headline: next ? profile.personal.discipline : current.title };
}

module.exports = { career, dateLabel };
