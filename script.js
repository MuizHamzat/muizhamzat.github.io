const railToggle = document.querySelector('.rail-toggle');
const railNavigation = document.querySelector('.rail-navigation');

function setRailOpen(open) {
    railNavigation?.classList.toggle('is-open', open);
    railToggle?.setAttribute('aria-expanded', String(open));
    const indicator = railToggle?.querySelector('span');
    if (indicator) indicator.textContent = open ? '-' : '+';
}

railToggle?.addEventListener('click', () => {
    setRailOpen(railToggle.getAttribute('aria-expanded') !== 'true');
});

railNavigation?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setRailOpen(false));
});

const missionList = document.querySelector('.mission-list');
const missionPanels = [...document.querySelectorAll('.mission-panels .mission-panel')];
const projectCount = document.querySelector('[data-project-count]');
const missionTabs = missionPanels.map((panel, index) => {
    const number = String(index + 1).padStart(2, '0');
    const tabId = `mission-tab-${index + 1}`;
    const panelId = `mission-panel-${index + 1}`;
    const projectTitle = panel.dataset.tabTitle?.trim()
        || panel.querySelector('.mission-details h3')?.textContent.trim()
        || `Project ${number}`;
    const kickerLabels = panel.querySelectorAll('.mission-kicker > span');
    const projectStatus = panel.dataset.tabMeta?.trim() || kickerLabels[1]?.textContent.trim() || 'PROJECT';

    panel.id = panelId;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tabId);
    panel.tabIndex = 0;
    panel.hidden = index !== 0;
    panel.classList.toggle('is-active', index === 0);
    if (kickerLabels[0]) kickerLabels[0].textContent = `PROJECT ${number}`;

    const tab = document.createElement('button');
    tab.className = 'mission-tab';
    tab.id = tabId;
    tab.type = 'button';
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-selected', String(index === 0));
    tab.setAttribute('aria-controls', panelId);
    tab.tabIndex = index === 0 ? 0 : -1;

    const numberLabel = document.createElement('span');
    numberLabel.className = 'mission-number';
    numberLabel.textContent = number;

    const tabCopy = document.createElement('span');
    tabCopy.className = 'mission-tab-copy';

    const titleLabel = document.createElement('strong');
    titleLabel.textContent = projectTitle;

    const statusLabel = document.createElement('small');
    statusLabel.textContent = projectStatus;
    tabCopy.append(titleLabel, statusLabel);

    const arrow = document.createElement('span');
    arrow.className = 'mission-arrow';
    arrow.textContent = String.fromCharCode(0x2197);

    tab.append(numberLabel, tabCopy, arrow);
    missionList?.append(tab);
    return tab;
});

if (projectCount) {
    projectCount.textContent = `${missionPanels.length} ${missionPanels.length === 1 ? 'PROJECT' : 'PROJECTS'}`;
}

function activateMission(tab, moveFocus = false) {
    missionTabs.forEach(item => {
        const selected = item === tab;
        item.classList.toggle('is-active', selected);
        item.setAttribute('aria-selected', String(selected));
        item.tabIndex = selected ? 0 : -1;
    });
    missionPanels.forEach(panel => {
        const selected = panel.id === tab.getAttribute('aria-controls');
        panel.hidden = !selected;
        panel.classList.toggle('is-active', selected);
    });
    if (moveFocus) tab.focus();
}

missionTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateMission(tab));
    tab.addEventListener('keydown', event => {
        let nextIndex = index;
        if (event.key === 'ArrowDown' || event.key === 'ArrowRight') nextIndex = (index + 1) % missionTabs.length;
        else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') nextIndex = (index - 1 + missionTabs.length) % missionTabs.length;
        else if (event.key === 'Home') nextIndex = 0;
        else if (event.key === 'End') nextIndex = missionTabs.length - 1;
        else return;
        event.preventDefault();
        activateMission(missionTabs[nextIndex], true);
    });
});

const sectionLinks = [...document.querySelectorAll('.rail-navigation a[href^="#"]')];
const sections = sectionLinks.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);

if ('IntersectionObserver' in window && sections.length) {
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const activeHash = `#${entry.target.id}`;
            sectionLinks.forEach(link => {
                if (link.getAttribute('href') === activeHash) link.setAttribute('aria-current', 'location');
                else link.removeAttribute('aria-current');
            });
        });
    }, { rootMargin: '-22% 0px -68% 0px' });
    sections.forEach(section => observer.observe(section));
}
