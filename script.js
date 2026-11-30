const openreel = document.getElementById("openreel");
const reeloverlay = document.getElementById("reeloverlay");
const fullreel = document.getElementById("fullreel");
const closereel = document.getElementById("closereel");

openreel.addEventListener("click", function () {
    reeloverlay.classList.add("active");
    fullreel.play();
});

closereel.addEventListener("click", function () {
    reeloverlay.classList.remove("active");
    fullreel.pause();
    fullreel.currentTime = 0;
});


/* ABOUT PANEL INTERACTION */

const openabout = document.getElementById("openabout");
const aboutoverlay = document.getElementById("aboutoverlay");
const aboutpanel = document.getElementById("aboutpanel");
const closeabout = document.getElementById("closeabout");


function openAboutPanel() {

    aboutpanel.classList.add("active");
    aboutoverlay.classList.add("active");

    aboutpanel.setAttribute("aria-hidden", "false");
    openabout.setAttribute("aria-expanded", "true");

    document.body.style.overflow = "hidden";

    closeabout.focus();

}


function closeAboutPanel() {

    aboutpanel.classList.remove("active");
    aboutoverlay.classList.remove("active");

    aboutpanel.setAttribute("aria-hidden", "true");
    openabout.setAttribute("aria-expanded", "false");

    document.body.style.overflow = "";

    openabout.focus();

}


// OPEN PANEL
openabout.addEventListener("click", openAboutPanel);


// CLOSE PANEL
closeabout.addEventListener("click", closeAboutPanel);


// CLOSE WHEN OVERLAY IS CLICKED
aboutoverlay.addEventListener("click", closeAboutPanel);


// CLOSE WITH ESCAPE KEY
document.addEventListener("keydown", function (event) {

    if (
        event.key === "Escape" &&
        aboutpanel.classList.contains("active")
    ) {
        closeAboutPanel();
    }

});









/* PROJECT SHOWCASE 2 - CIRCULAR DRAG CAROUSEL */

const secondprojectshowcase = document.querySelector(".secondprojectshowcase");

const secondprojectcards = Array.from(
    document.querySelectorAll(".secondprojectcard")
);

let visibleprojectcards = [...secondprojectcards];

let totalprojects = visibleprojectcards.length;

// Aura Studio starts in the centre
let activeproject = 1;

let startX = 0;
let dragProgress = 0;
let isDragging = false;
let hasDragged = false;
let suppressClick = false;


/* KEEP INDEX WITHIN THE PROJECT LOOP */

function wrapindex(index) {
    return ((index % totalprojects) + totalprojects) % totalprojects;
}


/* FIND THE SHORTEST DISTANCE AROUND THE CIRCLE */

function getrelativeposition(index) {

    let distance = index - activeproject - dragProgress;

    distance = (
        (distance + totalprojects / 2) % totalprojects
        + totalprojects
    ) % totalprojects - totalprojects / 2;

    return distance;

}


/* POSITION ALL SIX PROJECT CARDS */

function updatecarousel() {

    visibleprojectcards.forEach((card, index) => {

        const relativeposition = getrelativeposition(index);

        const distance = Math.abs(relativeposition);
        // Circular movement
        const angle = relativeposition * 22 * Math.PI / 180;

        const cardWidth = visibleprojectcards[0].offsetWidth;

        const spacing = cardWidth + window.innerWidth * 0.08;

        const radiusX = spacing / Math.sin(22 * Math.PI / 180);
        const radiusY = 1400;

        const x = Math.sin(angle) * radiusX;
        const y = (1 - Math.cos(angle)) * radiusY;

        // Rotation and scaling
        const rotation = relativeposition * 22;

        const scale = 1 - Math.min(distance * 0.12, 0.42);

        // Visual depth
        const zindex = Math.round(100 - distance * 10);

        // Gradually fade distant cards
        const opacity = Math.max(
            0.12,
            1 - Math.max(0, distance - 1) * 0.25
        );

        card.style.transform = `
            translate(-50%, -50%)
            translate3d(${x}px, ${y}px, 0)
            rotate(${rotation}deg)
            scale(${scale})
        `;

        card.style.zIndex = zindex;
        card.style.opacity = opacity;

        card.style.pointerEvents = distance <= 1.5 ? "auto" : "none";

    });

}


/* START DRAGGING */

secondprojectshowcase.addEventListener("pointerdown", function (event) {

    const card = event.target.closest(".secondprojectcard");

    if (!card) return;

    if (event.pointerType === "mouse" && event.button !== 0) return;

    isDragging = true;
    hasDragged = false;
    suppressClick = false;

    startX = event.clientX;
    dragProgress = 0;

    secondprojectshowcase.classList.add("isdragging");

    card.setPointerCapture(event.pointerId);

});


/* MOVE ALL CARDS WHILE DRAGGING */

secondprojectshowcase.addEventListener("pointermove", function (event) {

    if (!isDragging) return;

    const movement = event.clientX - startX;

    if (Math.abs(movement) > 8) {
        hasDragged = true;
    }

    // Dragging left moves forward
    dragProgress = -movement / (
        secondprojectshowcase.clientWidth * 0.34
    );

    updatecarousel();

});


/* RELEASE AND SNAP TO THE NEAREST PROJECT */

secondprojectshowcase.addEventListener("pointerup", function () {

    if (!isDragging) return;

    const completedsteps = Math.round(dragProgress);

    activeproject = wrapindex(activeproject + completedsteps);

    if (hasDragged) {
        suppressClick = true;
    }

    isDragging = false;
    dragProgress = 0;

    secondprojectshowcase.classList.remove("isdragging");

    updatecarousel();

});


/* CANCEL DRAGGING */

secondprojectshowcase.addEventListener("pointercancel", function () {

    if (!isDragging) return;

    isDragging = false;
    dragProgress = 0;

    secondprojectshowcase.classList.remove("isdragging");

    updatecarousel();

});


/* PREVENT PROJECT LINK OPENING AFTER A DRAG */

secondprojectshowcase.addEventListener("click", function (event) {

    if (suppressClick) {

        event.preventDefault();
        event.stopPropagation();

        suppressClick = false;

    }

}, true);


/* PREVENT BROWSER IMAGE DRAGGING */

secondprojectcards.forEach(card => {

    card.addEventListener("dragstart", function (event) {
        event.preventDefault();
    });

});


/* INITIALISE CAROUSEL */

if (totalprojects > 0) {
    updatecarousel();
}


/* PROJECT FILTERING */

const filterbuttons = document.querySelectorAll(".filterbutton");


filterbuttons.forEach(button => {

    button.addEventListener("click", function () {

        const selectedfilter = this.dataset.filter;

        // Update active button
        filterbuttons.forEach(filter => {
            filter.classList.remove("active");
        });

        this.classList.add("active");


        // Filter project cards
        visibleprojectcards = secondprojectcards.filter(card => {

            const category = card.dataset.category;

            return selectedfilter === "all" ||
                category === selectedfilter;

        });


        // Update carousel count
        totalprojects = visibleprojectcards.length;

        // Start with the second card in the centre
        activeproject = totalprojects > 1 ? 1 : 0;

        // Hide cards outside selected category
        secondprojectcards.forEach(card => {

            card.style.display = visibleprojectcards.includes(card)
                ? "flex"
                : "none";

        });


        // Refresh carousel
        updatecarousel();

    });

});


const contactform = document.getElementById("contactform");

contactform.addEventListener("submit", function (event) {

    event.preventDefault();

    const fullname = document.getElementById("fullname").value;
    const email = document.getElementById("email").value;
    const subject = document.getElementById("subject").value;
    const message = document.getElementById("message").value;

    const recipient = "idarasunday2000@gmail.com";

    const emailbody = `
Name: ${fullname}
Email: ${email}

Message:
${message}
    `;

    const mailto = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(emailbody)}`;

    window.location.href = mailto;

});




/* PROJECT SHOWCASE 1 - ENDLESS CURVED SCROLL */

const projecttrack = document.querySelector(".projecttrack");

const projectitems = Array.from(
    document.querySelectorAll(".projectitem")
);

let projectprogress = 0;
let projectlasttime = 0;


/* POSITION ALL PROJECT CARDS */

function updateprojectshowcase() {

    const total = projectitems.length;

    // Responsive spacing between project cards
    const cardWidth = projectitems[0].offsetWidth;

    const spacing = window.innerWidth <= 768
        ? cardWidth + window.innerWidth * 0.10
        : window.innerWidth * 0.21;

    const arcHeight = window.innerWidth * 0.14;

    projectitems.forEach((card, index) => {

        // Calculate each card's position in the loop
        let position = index - projectprogress;

        position = (
            (position + total / 2) % total + total
        ) % total - total / 2;

        const distance = Math.abs(position);

        // Horizontal movement
        const x = position * spacing;

        // Curved vertical movement
        const y = arcHeight * (
            1 - Math.cos(position * Math.PI / 3)
        ) / 2;

        // Rotation
        const rotation = position * 5;

        // Scale
        const scale = 1 - Math.min(distance * 0.055, 0.25);

        // Layering
        const zindex = Math.round(100 - distance * 10);

        card.style.transform = `
            translate(-50%, 0)
            translate3d(${x}px, ${y}px, 0)
            rotate(${rotation}deg)
            scale(${scale})
        `;

        card.style.zIndex = zindex;

    });

}


/* CONTINUOUS MOVEMENT */

function animateprojectshowcase(timestamp) {

    if (!projectlasttime) {
        projectlasttime = timestamp;
    }

    const deltatime = timestamp - projectlasttime;

    projectlasttime = timestamp;

    // Control scrolling speed
    projectprogress += deltatime * 0.00025;

    // Keep the progress within the project loop
    projectprogress %= projectitems.length;

    updateprojectshowcase();

    requestAnimationFrame(animateprojectshowcase);

}


/* START PROJECT SHOWCASE */

if (projecttrack && projectitems.length > 0) {

    updateprojectshowcase();

    requestAnimationFrame(animateprojectshowcase);

}

/* CLOSE NAVIGATION MENU AFTER CLICKING A LINK */

const navmenu = document.querySelector(".navmenu");
const navlinks = document.querySelectorAll(".navlinks a");

navlinks.forEach(link => {

    link.addEventListener("click", function () {

        navmenu.removeAttribute("open");

    });

});



/* UPDATE PROJECT SHOWCASES ON SCREEN RESIZE */

window.addEventListener("resize", function () {

    if (totalprojects > 0) {
        updatecarousel();
    }

    if (projectitems.length > 0) {
        updateprojectshowcase();
    }

});


/* PROJECT CAROUSEL ARROW NAVIGATION */

const previousproject = document.querySelector(".secondprojectarrow.prev");
const nextproject = document.querySelector(".secondprojectarrow.next");


function moveCarousel(direction) {

    if (totalprojects <= 1) return;

    activeproject = wrapindex(activeproject + direction);

    dragProgress = 0;

    updatecarousel();

}


/* PREVIOUS PROJECT */

previousproject.addEventListener("click", function (event) {

    event.stopPropagation();

    moveCarousel(-1);

});


/* NEXT PROJECT */

nextproject.addEventListener("click", function (event) {

    event.stopPropagation();

    moveCarousel(1);

});


/* ==================================
   SCROLL REVEAL INTERACTION
================================== */

const revealElements = document.querySelectorAll(`
    .heroheading,
    .herodescription,
    .statementsection p,
    .reelpreview,
    .leftpanel,
    .rightabout,
    .selectedheading,
    .selecteddescription,
    .selectedfilters,
    .processintro,
    .processstagehead,
    .processstageinfo,
    .processvisual,
    .processclosing,
    .contactformintro,
    .formgroup,
    .contactsubmit,
    .footerTop,
    .footerBottom
`);

const revealObserver = new IntersectionObserver(
    (entries, observer) => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                entry.target.classList.add("reveal-active");

                observer.unobserve(entry.target);

            }

        });

    },
    {
        threshold: 0.15
    }
);


/* OBSERVE ALL ELEMENTS */

revealElements.forEach(element => {

    revealObserver.observe(element);

});
