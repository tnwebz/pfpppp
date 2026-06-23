document.addEventListener("DOMContentLoaded", () => {
    // Register ScrollTrigger
    gsap.registerPlugin(ScrollTrigger);

    /* =========================================
       THEME TOGGLE
       ========================================= */
    const themeToggleBtn = document.getElementById("theme-toggle");
    const htmlEl = document.documentElement;
    
    themeToggleBtn.addEventListener("click", () => {
        htmlEl.classList.toggle("dark");
    });

    /* =========================================
       MENU TOGGLE
       ========================================= */
    const menuBtn = document.getElementById("menu-btn");
    const closeBtn = document.getElementById("close-btn");
    const dropdownMenu = document.getElementById("dropdown-menu");
    let isMenuOpen = false;

    function toggleMenu() {
        isMenuOpen = !isMenuOpen;
        if (isMenuOpen) {
            menuBtn.classList.add("hidden");
            closeBtn.classList.remove("hidden");
            dropdownMenu.classList.add("active");
        } else {
            menuBtn.classList.remove("hidden");
            closeBtn.classList.add("hidden");
            dropdownMenu.classList.remove("active");
        }
    }

    menuBtn.addEventListener("click", toggleMenu);
    closeBtn.addEventListener("click", toggleMenu);

    // Close menu when clicking menu items
    const menuItems = document.querySelectorAll(".menu-item");
    menuItems.forEach(item => {
        item.addEventListener("click", () => {
            if (isMenuOpen) toggleMenu();
        });
    });

    // Close menu when clicking outside
    document.addEventListener("click", (e) => {
        if (isMenuOpen && !dropdownMenu.contains(e.target) && !menuBtn.contains(e.target) && !closeBtn.contains(e.target)) {
            toggleMenu();
        }
    });

    /* =========================================
       BLURTEXT ANIMATION LOGIC
       ========================================= */
    const blurTextElements = document.querySelectorAll('.blur-text');
    
    blurTextElements.forEach(el => {
        const text = el.getAttribute('data-text');
        const animateBy = el.getAttribute('data-animate-by');
        const segments = animateBy === "words" ? text.split(" ") : text.split("");
        
        el.innerHTML = '';
        
        segments.forEach((segment, i) => {
            const span = document.createElement('span');
            span.style.display = "inline-block";
            span.style.filter = "blur(10px)";
            span.style.opacity = "0";
            span.style.transform = "translateY(-20px)";
            
            span.textContent = segment;
            if (animateBy === "words" && i < segments.length - 1) {
                span.innerHTML += "&nbsp;";
            }
            
            el.appendChild(span);
        });

        // Intersection Observer to trigger animation
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const spans = el.querySelectorAll('span');
                    spans.forEach((span, i) => {
                        const delay = animateBy === "words" ? 120 : 60; // slightly faster for readability
                        span.style.transition = `all 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${i * delay}ms`;
                        
                        void span.offsetWidth; // Force reflow
                        
                        span.style.filter = "blur(0px)";
                        span.style.opacity = "1";
                        span.style.transform = "translateY(0)";
                    });
                    observer.unobserve(el);
                }
            });
        }, { threshold: 0.1 });
        
        observer.observe(el);
    });

    /* =========================================
       PHYSICS CURSOR & MAGNETIC EFFECT
       ========================================= */
    const cursor = document.getElementById("cursor");
    const cursorFollower = document.getElementById("cursor-follower");
    const magneticItems = document.querySelectorAll(".magnetic-item");

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let cursorX = window.innerWidth / 2;
    let cursorY = window.innerHeight / 2;
    let followerX = window.innerWidth / 2;
    let followerY = window.innerHeight / 2;

    window.addEventListener("mousemove", (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    gsap.ticker.add(() => {
        cursorX += (mouseX - cursorX) * 0.5;
        cursorY += (mouseY - cursorY) * 0.5;
        gsap.set(cursor, { x: cursorX, y: cursorY });

        followerX += (mouseX - followerX) * 0.1;
        followerY += (mouseY - followerY) * 0.1;
        gsap.set(cursorFollower, { x: followerX, y: followerY });
    });

    magneticItems.forEach(item => {
        item.addEventListener("mousemove", (e) => {
            const rect = item.getBoundingClientRect();
            const relX = e.clientX - rect.left - rect.width / 2;
            const relY = e.clientY - rect.top - rect.height / 2;
            
            gsap.to(item, {
                x: relX * 0.15,
                y: relY * 0.15,
                ease: "power2.out",
                duration: 0.3
            });
            cursorFollower.classList.add("active");
        });

        item.addEventListener("mouseleave", () => {
            gsap.to(item, {
                x: 0,
                y: 0,
                ease: "elastic.out(1, 0.3)",
                duration: 1.5
            });
            cursorFollower.classList.remove("active");
        });
    });

    /* =========================================
       PHYSICS REPULSION FOR CARDS
       ========================================= */
    const cards = document.querySelectorAll('.project-card');
    window.addEventListener("mousemove", (e) => {
        cards.forEach(card => {
            const rect = card.getBoundingClientRect();
            const cardCenterX = rect.left + rect.width / 2;
            const cardCenterY = rect.top + rect.height / 2;
            
            const dx = e.clientX - cardCenterX;
            const dy = e.clientY - cardCenterY;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if(distance < 300) {
                const angle = Math.atan2(dy, dx);
                const push = (300 - distance) / 300 * 15;
                
                gsap.to(card, {
                    x: -Math.cos(angle) * push,
                    y: -Math.sin(angle) * push,
                    duration: 0.5,
                    ease: "power2.out"
                });
            } else {
                gsap.to(card, {
                    x: 0,
                    y: 0,
                    duration: 1,
                    ease: "power2.out"
                });
            }
        });
    });

    /* =========================================
       ORBITING SKILLS (Tech Stack)
       ========================================= */
    const skillsContainer = document.getElementById('orbiting-skills-container');
    if (skillsContainer) {
        const iconComponents = {
            html: { color: '#E34F26', svg: '<svg viewBox="0 0 24 24" fill="currentColor" style="width:100%; height:100%;"><path d="M1.5 0h21l-1.91 21.563L11.977 24l-8.564-2.438L1.5 0zm7.031 9.75l-.232-2.718 10.059.003.23-2.622L5.412 4.41l.698 8.01h9.126l-.326 3.426-2.91.804-2.955-.81-.188-2.11H6.248l.33 4.171L12 19.351l5.379-1.443.744-8.157H8.531z" fill="#E34F26"/></svg>' },
            css: { color: '#1572B6', svg: '<svg viewBox="0 0 24 24" fill="currentColor" style="width:100%; height:100%;"><path d="M1.5 0h21l-1.91 21.563L11.977 24l-8.565-2.438L1.5 0zm17.09 4.413L5.41 4.41l.213 2.622 10.125.002-.255 2.716h-6.64l.24 2.573h6.182l-.366 3.523-2.91.804-2.956-.81-.188-2.11h-2.61l.29 3.751L12 19.351l5.379-1.443.744-8.157z" fill="#1572B6"/></svg>' },
            javascript: { color: '#F7DF1E', svg: '<svg viewBox="0 0 24 24" fill="currentColor" style="width:100%; height:100%;"><rect width="24" height="24" fill="#F7DF1E"/><path d="M22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z" fill="#323330"/></svg>' },
            react: { color: '#61DAFB', svg: '<svg viewBox="0 0 24 24" fill="none" style="width:100%; height:100%;"><g stroke="#61DAFB" stroke-width="1" fill="none"><circle cx="12" cy="12" r="2.05" fill="#61DAFB"/><ellipse cx="12" cy="12" rx="11" ry="4.2"/><ellipse cx="12" cy="12" rx="11" ry="4.2" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="11" ry="4.2" transform="rotate(120 12 12)"/></g></svg>' },
            node: { color: '#339933', svg: '<svg viewBox="0 0 24 24" fill="currentColor" style="width:100%; height:100%;"><path d="M11.998 24c-.321 0-.641-.084-.922-.247l-2.936-1.737c-.438-.245-.224-.332-.08-.383.585-.203.703-.25 1.328-.602.065-.037.151-.023.218.017l2.256 1.339c.082.045.198.045.275 0l8.795-5.076c.082-.047.135-.141.135-.241V6.921c0-.103-.055-.198-.137-.246l-8.791-5.072c-.081-.047-.189-.047-.273 0L2.075 6.675c-.084.048-.139.144-.139.246v10.146c0 .1.055.194.139.241l2.409 1.392c1.307.654 2.108-.116 2.108-.89V7.787c0-.142.114-.253.256-.253h1.115c.139 0 .255.112.255.253v10.021c0 1.745-.95 2.745-2.604 2.745-.508 0-.909 0-2.026-.551L1.352 18.675C.533 18.215 0 17.352 0 16.43V6.284c0-.922.533-1.786 1.352-2.245L10.147-.963c.8-.452 1.866-.452 2.657 0l8.796 5.002c.819.459 1.352 1.323 1.352 2.245v10.146c0 .922-.533 1.783-1.352 2.245l-8.796 5.078c-.28.163-.601.247-.926.247zm2.717-6.993c-3.849 0-4.654-1.766-4.654-3.246 0-.14.114-.253.256-.253h1.136c.127 0 .232.091.252.215.173 1.164.686 1.752 3.01 1.752 1.852 0 2.639-.419 2.639-1.401 0-.566-.224-1.03-3.099-1.249-2.404-.184-3.89-.768-3.89-2.689 0-1.771 1.491-2.825 3.991-2.825 2.808 0 4.199.975 4.377 3.068.007.072-.019.141-.065.193-.047.049-.111.077-.178.077h-1.14c-.119 0-.225-.083-.248-.196-.276-1.224-.944-1.616-2.746-1.616-2.023 0-2.259.705-2.259 1.234 0 .641.278.827 3.006 1.19 2.7.359 3.982.866 3.982 2.771 0 1.922-1.603 3.024-4.399 3.024z" fill="#339933"/></svg>' },
            tailwind: { color: '#06B6D4', svg: '<svg viewBox="0 0 24 24" fill="currentColor" style="width:100%; height:100%;"><path d="M12.001 4.8c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C13.666 10.618 15.027 12 18.001 12c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C16.337 6.182 14.976 4.8 12.001 4.8zm-6 7.2c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624 1.177 1.194 2.538 2.576 5.512 2.576 3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C10.337 13.382 8.976 12 6.001 12z" fill="#06B6D4"/></svg>' }
        };

        const skillsConfig = [
            { id: 'html', orbitRadius: 100, size: 40, speed: 1, iconType: 'html', phaseShift: 0, label: 'HTML5' },
            { id: 'css', orbitRadius: 100, size: 45, speed: 1, iconType: 'css', phaseShift: (2 * Math.PI) / 3, label: 'CSS3' },
            { id: 'javascript', orbitRadius: 100, size: 40, speed: 1, iconType: 'javascript', phaseShift: (4 * Math.PI) / 3, label: 'JavaScript' },
            { id: 'react', orbitRadius: 180, size: 50, speed: -0.6, iconType: 'react', phaseShift: 0, label: 'React' },
            { id: 'node', orbitRadius: 180, size: 45, speed: -0.6, iconType: 'node', phaseShift: (2 * Math.PI) / 3, label: 'Node.js' },
            { id: 'tailwind', orbitRadius: 180, size: 40, speed: -0.6, iconType: 'tailwind', phaseShift: (4 * Math.PI) / 3, label: 'Tailwind CSS' }
        ];

        let time = 0;
        let isPaused = false;
        let nodesArray = [];

        skillsConfig.forEach(config => {
            const nodeEl = document.createElement('div');
            nodeEl.className = 'orbiting-skill-node';
            nodeEl.style.width = `${config.size}px`;
            nodeEl.style.height = `${config.size}px`;

            const iconData = iconComponents[config.iconType];

            nodeEl.innerHTML = `
                <div class="orbiting-skill-glass">
                    ${iconData.svg}
                </div>
                <div class="orbiting-skill-label">${config.label}</div>
            `;

            nodeEl.addEventListener('mouseenter', () => {
                isPaused = true;
                nodeEl.classList.add('hovered');
                const glass = nodeEl.querySelector('.orbiting-skill-glass');
                glass.style.boxShadow = `0 0 30px ${iconData.color}40, 0 0 60px ${iconData.color}20`;
            });

            nodeEl.addEventListener('mouseleave', () => {
                isPaused = false;
                nodeEl.classList.remove('hovered');
                const glass = nodeEl.querySelector('.orbiting-skill-glass');
                glass.style.boxShadow = '';
            });

            skillsContainer.appendChild(nodeEl);
            nodesArray.push({ element: nodeEl, config });
        });

        // Optional container pause
        skillsContainer.addEventListener('mouseenter', () => { isPaused = true; });
        skillsContainer.addEventListener('mouseleave', () => { isPaused = false; });

        // Update loop
        gsap.ticker.add((timeInSeconds, deltaTime) => {
            if (!isPaused) {
                time += (deltaTime / 1000);
            }

            nodesArray.forEach(({ element, config }) => {
                const angle = time * config.speed + config.phaseShift;
                const x = Math.cos(angle) * config.orbitRadius;
                const y = Math.sin(angle) * config.orbitRadius;
                
                element.style.transform = `translate(calc(${x}px - 50%), calc(${y}px - 50%))`;
            });
        });
    }

    /* =========================================
       EDUCATION (Orbit / Drifting Nodes)
       ========================================= */
    const node1 = document.querySelector('.node-1');
    const node2 = document.querySelector('.node-2');

    if (node1 && node2) {
        // We will animate the node offsets circularly to simulate orbit
        // Node 1 orbit simulation
        gsap.to(node1, {
            x: 20,
            y: -15,
            duration: 6,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut"
        });
        
        // Node 2 orbit simulation
        gsap.to(node2, {
            x: -25,
            y: 20,
            duration: 8,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut"
        });
    }

    /* =========================================
       SCROLL ANIMATIONS (Staggered Project Cards & About Sections)
       ========================================= */
    gsap.from(".project-card", {
        y: 100,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        ease: "power3.out",
        scrollTrigger: {
            trigger: ".work-section",
            start: "top 80%",
        }
    });

    gsap.from(".about-column", {
        y: 80,
        opacity: 0,
        duration: 1,
        stagger: 0.15,
        ease: "power3.out",
        scrollTrigger: {
            trigger: ".about-section",
            start: "top 85%",
        }
    });

    /* =========================================
       3D SHOWCASE SCROLL (ContainerScroll replication)
       ========================================= */
    const scrollCard = document.querySelector('.scroll-card');
    const scrollHeader = document.querySelector('.scroll-header');

    if (scrollCard && scrollHeader) {
        gsap.to(scrollCard, {
            scrollTrigger: {
                trigger: ".showcase-section",
                start: "top 40%",
                end: "bottom bottom",
                scrub: 1,
            },
            rotateX: 0,
            scale: 1,
            y: 0,
            ease: "none"
        });

        gsap.to(scrollHeader, {
            scrollTrigger: {
                trigger: ".showcase-section",
                start: "top 40%",
                end: "bottom bottom",
                scrub: 1,
            },
            y: -100,
            ease: "none"
        });
    }

    /* =========================================
       LAMP EFFECT SCROLL
       ========================================= */
    const lampBeams = document.querySelectorAll('.lamp-anim-beam');
    const lampGlow = document.querySelector('.lamp-anim-glow');
    const lampLine = document.querySelector('.lamp-anim-line');
    const lampTitle = document.querySelector('.lamp-title');

    if (lampBeams.length > 0) {
        gsap.to(lampBeams, {
            scrollTrigger: {
                trigger: ".lamp-section",
                start: "top 60%",
                toggleActions: "play none none reverse"
            },
            width: "30rem",
            opacity: 1,
            duration: 0.8,
            ease: "power2.inOut"
        });

        gsap.to(lampGlow, {
            scrollTrigger: {
                trigger: ".lamp-section",
                start: "top 60%",
                toggleActions: "play none none reverse"
            },
            width: "16rem",
            duration: 0.8,
            ease: "power2.inOut"
        });

        gsap.to(lampLine, {
            scrollTrigger: {
                trigger: ".lamp-section",
                start: "top 60%",
                toggleActions: "play none none reverse"
            },
            width: "30rem",
            duration: 0.8,
            ease: "power2.inOut"
        });

        gsap.from(lampTitle, {
            scrollTrigger: {
                trigger: ".lamp-section",
                start: "top 60%",
                toggleActions: "play none none reverse"
            },
            y: 100,
            opacity: 0.5,
            duration: 0.8,
            ease: "power2.inOut"
        });
    }

    /* =========================================
       IMAGE ACCORDION (Mindset Section)
       ========================================= */
    const accordionContainer = document.getElementById('mindset-accordion');
    if (accordionContainer) {
        const accordionItems = [
            { 
                id: 1, 
                title: 'Technical Comm', 
                content: 'Explaining complex hardware and code to cross-functional teams, clients, and non-technical stakeholders.',
                imageUrl: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?q=80&w=2070&auto=format&fit=crop' 
            },
            { 
                id: 2, 
                title: 'Collab Problem-Solving', 
                content: 'Dividing tasks, collaborating, and integrating software and hardware sub-systems to build robust solutions.',
                imageUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=2070&auto=format&fit=crop' 
            },
            { 
                id: 3, 
                title: 'Analytical Troubleshooting', 
                content: 'Using a structured, methodical approach to find the root cause of circuit or code failures.',
                imageUrl: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?q=80&w=2070&auto=format&fit=crop' 
            },
            { 
                id: 4, 
                title: 'Adaptability & Learning', 
                content: 'Picking up new tools, languages, or microcontroller frameworks on the fly to stay ahead.',
                imageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=2070&auto=format&fit=crop' 
            },
            { 
                id: 5, 
                title: 'Attention to Detail', 
                content: 'Ensuring precision in PCB layouts and embedded scripts where a misplaced semicolon can break the system.',
                imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=2070&auto=format&fit=crop' 
            }
        ];

        let activeIndex = 4;
        const nodeElements = [];

        accordionItems.forEach((item, index) => {
            const node = document.createElement('div');
            node.className = `accordion-item ${index === activeIndex ? 'active' : ''}`;
            
            node.innerHTML = `
                <img src="${item.imageUrl}" alt="${item.title}" class="accordion-bg" onerror="this.onerror=null; this.src='https://placehold.co/400x450/2d3748/ffffff?text=Image+Error';">
                <div class="accordion-overlay"></div>
                <div class="accordion-content-box">
                    <span class="accordion-title">${item.title}</span>
                    <p class="accordion-desc">${item.content}</p>
                </div>
            `;

            node.addEventListener('mouseenter', () => {
                if (activeIndex !== index) {
                    nodeElements[activeIndex].classList.remove('active');
                    activeIndex = index;
                    nodeElements[activeIndex].classList.add('active');
                }
            });

            accordionContainer.appendChild(node);
            nodeElements.push(node);
        });
    }
});
