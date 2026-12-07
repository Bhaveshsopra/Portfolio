'use strict';

//Opening or closing side bar

const elementToggleFunc = function (elem) { elem.classList.toggle("active"); }

const sidebar = document.querySelector("[data-sidebar]");
const sidebarBtn = document.querySelector("[data-sidebar-btn]");

sidebarBtn.addEventListener("click", function() {elementToggleFunc(sidebar); })

//Activating Filter Select and filtering options

const select = document.querySelector('[data-select]');
const selectItems = document.querySelectorAll('[data-select-item]');
const selectValue = document.querySelector('[data-select-value]');
const filterBtn = document.querySelectorAll('[data-filter-btn]');

select.addEventListener('click', function () {elementToggleFunc(this); });

for(let i = 0; i < selectItems.length; i++) {
    selectItems[i].addEventListener('click', function() {

        let selectedValue = this.innerText.toLowerCase();
        selectValue.innerText = this.innerText;
        elementToggleFunc(select);
        filterFunc(selectedValue);

    });
}

const filterItems = document.querySelectorAll('[data-filter-item]');

const filterFunc = function (selectedValue) {
    for(let i = 0; i < filterItems.length; i++) {
        if(selectedValue == "all") {
            filterItems[i].classList.add('active');
        } else if (selectedValue == filterItems[i].dataset.category) {
            filterItems[i].classList.add('active');
        } else {
            filterItems[i].classList.remove('active');
        }
    }
}

//Enabling filter button for larger screens 

let lastClickedBtn = filterBtn[0];

for (let i = 0; i < filterBtn.length; i++) {
    
    filterBtn[i].addEventListener('click', function() {

        let selectedValue = this.innerText.toLowerCase();
        selectValue.innerText = this.innerText;
        filterFunc(selectedValue);

        lastClickedBtn.classList.remove('active');
        this.classList.add('active');
        lastClickedBtn = this;

    })
}

// Contact form: sends the message to Gmail through FormSubmit

const form = document.querySelector('[data-form]');
const formInputs = document.querySelectorAll('[data-form-input]');
const formBtn = document.querySelector('[data-form-btn]');
const formStatus = document.querySelector('[data-form-status]');

for (let i = 0; i < formInputs.length; i++) {
    formInputs[i].addEventListener('input', function () {
        if (form.checkValidity()) {
            formBtn.removeAttribute('disabled');
        } else {
            formBtn.setAttribute('disabled', '');
        }
    });
}

const setStatus = function (text, type) {
    formStatus.textContent = text;
    formStatus.className = 'form-status ' + (type || '');
};

form.addEventListener('submit', async function (event) {
    event.preventDefault();

    const label = formBtn.querySelector('span');
    formBtn.setAttribute('disabled', '');
    label.textContent = 'Sending...';
    setStatus('', '');

    try {
        const response = await fetch(form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), {
            method: 'POST',
            headers: { 'Accept': 'application/json' },
            body: new FormData(form)
        });
        const result = await response.json();

        if (response.ok && String(result.success) === 'true') {
            setStatus('Thanks! Your message was sent. I will reply soon.', 'success');
            form.reset();
            label.textContent = 'Send Message';
        } else {
            throw new Error(result.message || 'Request failed');
        }
    } catch (error) {
        setStatus('Could not send your message. Please email me directly at bhaveshsopra343@gmail.com.', 'error');
        label.textContent = 'Send Message';
        formBtn.removeAttribute('disabled');
    }
});

// Enabling Page Navigation

const navigationLinks = document.querySelectorAll('[data-nav-link]');
const pages = document.querySelectorAll('[data-page]');

const showPage = function (name) {
    for (let i = 0; i < pages.length; i++) {
        const match = pages[i].dataset.page === name;
        pages[i].classList.toggle('active', match);
    }
    for (let i = 0; i < navigationLinks.length; i++) {
        navigationLinks[i].classList.toggle('active', navigationLinks[i].textContent.trim().toLowerCase() === name);
    }
    window.scrollTo(0, 0);
};

for (let i = 0; i < navigationLinks.length; i++) {
    navigationLinks[i].addEventListener('click', function () {
        const name = this.textContent.trim().toLowerCase();
        showPage(name);
        history.replaceState(null, '', '#' + name);
    });
}

// Open the page named in the URL (e.g. index.html#contact)
const startPage = location.hash.replace('#', '');
if (startPage && document.querySelector('[data-page="' + startPage + '"]')) {
    showPage(startPage);
}
