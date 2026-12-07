'use strict';

const menuToggle = document.querySelector('[data-menu-toggle]');
const navigation = document.querySelector('#primary-navigation');
const navigationLinks = document.querySelectorAll('[data-nav-link]');

const closeNavigation = function () {
    if (!menuToggle || !navigation) {
        return;
    }

    menuToggle.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('is-open');
};

if (menuToggle && navigation) {
    menuToggle.addEventListener('click', function () {
        const isExpanded = menuToggle.getAttribute('aria-expanded') !== 'true';
        menuToggle.setAttribute('aria-expanded', String(isExpanded));
        navigation.classList.toggle('is-open', isExpanded);
    });

    navigation.addEventListener('click', function (event) {
        if (event.target.closest('[data-nav-link]')) {
            closeNavigation();
        }
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
            closeNavigation();
            menuToggle.focus();
        }
    });

    document.addEventListener('click', function (event) {
        if (
            menuToggle.getAttribute('aria-expanded') === 'true' &&
            !navigation.contains(event.target) &&
            !menuToggle.contains(event.target)
        ) {
            closeNavigation();
        }
    });
}

const profileToggle = document.querySelector('[data-sidebar-btn]');
const profileCard = document.querySelector('.profile-card');
const profileLabel = document.querySelector('[data-profile-label]');

if (profileToggle && profileCard) {
    profileToggle.addEventListener('click', function () {
        const isExpanded = profileToggle.getAttribute('aria-expanded') !== 'true';
        profileToggle.setAttribute('aria-expanded', String(isExpanded));
        profileCard.classList.toggle('is-open', isExpanded);
        if (profileLabel) {
            profileLabel.textContent = isExpanded ? 'Less about me' : 'More about me';
        }
    });
}

const filterButtons = document.querySelectorAll('[data-filter-btn]');
const projectItems = document.querySelectorAll('[data-filter-item]');

const filterProjects = function (category) {
    projectItems.forEach(function (item) {
        const isVisible = category === 'all' || item.dataset.category === category;
        item.classList.toggle('active', isVisible);
        if (isVisible) {
            item.classList.add('is-visible');
        }
    });

    filterButtons.forEach(function (button) {
        const isSelected = button.dataset.filterCategory === category;
        button.classList.toggle('active', isSelected);
        button.setAttribute('aria-pressed', String(isSelected));
    });
};

filterButtons.forEach(function (button) {
    button.addEventListener('click', function () {
        filterProjects(button.dataset.filterCategory);
    });
});

const skillsToggle = document.querySelector('[data-skills-toggle]');
const skillsSection = document.querySelector('.skill');
const extraSkills = document.querySelectorAll('.skill-extra');
const extraSkillGroups = document.querySelectorAll('.skill-extra-group');
const totalSkills = document.querySelectorAll('.skills-item').length;

if (skillsToggle && skillsSection) {
    skillsToggle.addEventListener('click', function () {
        const isExpanded = skillsToggle.getAttribute('aria-expanded') !== 'true';
        skillsToggle.setAttribute('aria-expanded', String(isExpanded));
        skillsSection.classList.toggle('is-expanded', isExpanded);
        skillsToggle.querySelector('span:first-child').textContent = isExpanded
            ? 'Show fewer skills'
            : 'Show all ' + totalSkills + ' skills';

        extraSkills.forEach(function (skill) {
            skill.setAttribute('aria-hidden', String(!isExpanded));
        });

        extraSkillGroups.forEach(function (group) {
            group.setAttribute('aria-hidden', String(!isExpanded));
        });
    });
}

const form = document.querySelector('[data-form]');
const formButton = document.querySelector('[data-form-btn]');
const formStatus = document.querySelector('[data-form-status]');
let isSubmitting = false;

const setFormStatus = function (message, type) {
    if (!formStatus) {
        return;
    }

    formStatus.textContent = message;
    formStatus.className = 'form-status' + (type ? ' ' + type : '');
};

if (form && formButton) {
    form.addEventListener('submit', async function (event) {
        event.preventDefault();

        if (isSubmitting || !form.reportValidity()) {
            return;
        }

        const honeypot = form.elements.namedItem('bot-field');
        if (honeypot && honeypot.value) {
            setFormStatus('Unable to submit this message. Please try again.', 'error');
            return;
        }

        const submission = new URLSearchParams(new FormData(form)).toString();
        isSubmitting = true;
        const buttonLabel = formButton.querySelector('span:first-child');
        const fields = form.querySelectorAll('input:not([type="hidden"]), textarea');

        fields.forEach(function (field) {
            field.disabled = true;
        });
        formButton.disabled = true;
        formButton.setAttribute('aria-busy', 'true');
        if (buttonLabel) {
            buttonLabel.textContent = 'Sending…';
        }
        setFormStatus('Sending your message…', 'loading');

        try {
            const response = await fetch(form.action, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: submission
            });

            if (!response.ok) {
                throw new Error('Netlify Forms returned HTTP ' + response.status);
            }

            form.reset();
            setFormStatus('Your message was submitted. Thank you — I’ll be in touch.', 'success');
        } catch (error) {
            console.error('Netlify form submission failed:', error);
            setFormStatus(
                'Your message could not be sent. Check that this site is deployed to Netlify and the contact form is enabled, or email bhaveshsopra9@gmail.com.',
                'error'
            );
        } finally {
            isSubmitting = false;
            fields.forEach(function (field) {
                field.disabled = false;
            });
            formButton.removeAttribute('aria-busy');
            if (buttonLabel) {
                buttonLabel.textContent = 'Send message';
            }
            formButton.disabled = false;
        }
    });
}

const sections = document.querySelectorAll('[data-page]');

const setActiveNavigation = function (id) {
    navigationLinks.forEach(function (link) {
        const isActive = link.hash === '#' + id;
        link.classList.toggle('active', isActive);

        if (isActive) {
            link.setAttribute('aria-current', 'location');
        } else {
            link.removeAttribute('aria-current');
        }
    });
};

navigationLinks.forEach(function (link) {
    link.addEventListener('click', function () {
        const id = link.hash.slice(1);
        if (id) {
            setActiveNavigation(id);
        }
    });
});

if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(function (entries) {
        const visibleSections = entries.filter(function (entry) {
            return entry.isIntersecting;
        });

        if (visibleSections.length) {
            visibleSections.sort(function (a, b) {
                return b.intersectionRatio - a.intersectionRatio;
            });
            setActiveNavigation(visibleSections[0].target.id);
        }
    }, {
        rootMargin: '-24% 0px -58% 0px',
        threshold: [0, .15, .35, .6]
    });

    sections.forEach(function (section) {
        sectionObserver.observe(section);
    });

    const revealElements = document.querySelectorAll('[data-reveal]');
    const revealObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        rootMargin: '0px 0px -8% 0px',
        threshold: .12
    });

    document.documentElement.classList.add('js-enabled');
    revealElements.forEach(function (element) {
        revealObserver.observe(element);
    });
}

const currentSection = window.location.hash.slice(1);
if (currentSection && document.getElementById(currentSection)) {
    setActiveNavigation(currentSection);
}
