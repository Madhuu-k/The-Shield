import { useEffect, useRef, useState } from "react";
import ProductPreview from "../Components/landing/ProductPreview";
import "./Landing.css";

const GITHUB_URL = "https://github.com/Madhuu-k";

const NAV = [["features", "Features"], ["how", "How It Works"], ["about", "About"]];

const FEATURES = [
    ["Dataset Inspection", "Page through your data with column types, column statistics and missing values clearly marked."],
    ["Data Cleaning", "Fill gaps, remove duplicates and empty rows or columns, rename, standardize text and convert types."],
    ["Advanced Analysis", "Find invalid emails, compare Pearson or Spearman correlations and detect outliers with the IQR method."],
    ["Data Quality", "See completeness, uniqueness, missing values and duplicates, then compare before and after."],
];

const STEPS = [
    ["Upload", "Drop in a CSV, XLS or XLSX file."],
    ["Analyse", "Review quality figures, charts and checks."],
    ["Clean", "Choose each operation and confirm it."],
    ["Export", "Download the cleaned dataset."],
];

const REASONS = [
    ["You decide every change", "No cleaning runs until you select it and confirm it."],
    ["Mistakes are reversible", "Undo steps back through your last 10 cleaning operations."],
    ["Your original stays intact", "Cleaning works on an uploaded copy. The file on your computer is never edited."],
    ["No database", "Datasets are held in the server's memory and are gone when it restarts."],
];

// The app routes on the URL hash, so sections are reached by scrolling instead of #links
const scrollToSection = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

// fades elements marked .reveal in as they enter the screen
function useReveal() {
    const ref = useRef(null);

    useEffect(() => {
        const items = ref.current.querySelectorAll(".reveal");
        const observer = new IntersectionObserver(
            (entries) => entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            }),
            { threshold: 0.15 },
        );
        items.forEach((item) => observer.observe(item));
        return () => observer.disconnect();
    }, []);

    return ref;
}

function Landing() {
    const [menuOpen, setMenuOpen] = useState(false);
    const ref = useReveal();

    const goTo = (id) => {
        setMenuOpen(false);
        scrollToSection(id);
    };

    return (
        <div className="landing" ref={ref}>
            <header className="land-nav">
                <div className="land-wrap land-nav-inner">
                    <a className="brand" href="#/">
                        <img src="/logo.png" alt="" width="36" height="36" />
                        <span>THE SHIELD</span>
                    </a>
                    <button
                        className="menu-toggle"
                        aria-expanded={menuOpen}
                        aria-controls="land-menu"
                        onClick={() => setMenuOpen(!menuOpen)}
                    >
                        {menuOpen ? "Close" : "Menu"}
                    </button>
                    <nav id="land-menu" className={menuOpen ? "land-menu open" : "land-menu"} aria-label="Landing page">
                        {NAV.map(([id, label]) => (
                            <button key={id} className="land-link" onClick={() => goTo(id)}>{label}</button>
                        ))}
                        <a className="land-link" href="#/login">Login</a>
                        <a className="btn btn-primary" href="#/dashboard">Get Started</a>
                    </nav>
                </div>
            </header>

            <main>
                <section className="land-wrap hero">
                    <div className="hero-copy">
                        <p className="eyebrow">Dataset inspection and cleaning</p>
                        <h1>Your Data. Your Control. Your Shield.</h1>
                        <p className="lead">
                            Upload a spreadsheet, see what is wrong with it, and fix it one confirmed step at a time.
                        </p>
                        <div className="actions">
                            <a className="btn btn-primary" href="#/dashboard">Get Started</a>
                            <button className="btn" onClick={() => goTo("how")}>See How It Works</button>
                        </div>
                    </div>
                    <div className="hero-visual">
                        <ProductPreview />
                    </div>
                </section>

                <section id="features" className="land-section">
                    <div className="land-wrap">
                        <p className="eyebrow reveal">Features</p>
                        <h2 className="reveal">Everything between a raw file and a clean one</h2>
                        <div className="land-grid">
                            {FEATURES.map(([title, text]) => (
                                <article key={title} className="land-card reveal">
                                    <h3>{title}</h3>
                                    <p>{text}</p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                <section id="how" className="land-section band">
                    <div className="land-wrap">
                        <p className="eyebrow reveal">How It Works</p>
                        <h2 className="reveal">Upload → Analyse → Clean → Export</h2>
                        <ol className="land-grid steps">
                            {STEPS.map(([title, text], index) => (
                                <li key={title} className="land-card reveal" style={{ transitionDelay: `${index * 100}ms` }}>
                                    <span className="step-number">0{index + 1}</span>
                                    <h3>{title}</h3>
                                    <p>{text}</p>
                                </li>
                            ))}
                        </ol>
                    </div>
                </section>

                <section id="why" className="land-section">
                    <div className="land-wrap why">
                        <div className="reveal">
                            <p className="eyebrow">Why THE SHIELD</p>
                            <h2>Nothing changes behind your back</h2>
                        </div>
                        <dl>
                            {REASONS.map(([title, text]) => (
                                <div key={title} className="reason reveal">
                                    <dt>{title}</dt>
                                    <dd>{text}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </section>

                <section className="land-section cta">
                    <div className="land-wrap reveal">
                        <h2>Start with your own dataset</h2>
                        <a className="btn" href="#/dashboard">Get Started</a>
                    </div>
                </section>
            </main>

            <footer id="about" className="land-wrap land-footer">
                <div>
                    <span className="brand">
                        <img src="/logo.png" alt="" width="28" height="28" />
                        <span>THE SHIELD</span>
                    </span>
                    <p>A web application for inspecting and cleaning datasets, built with React, FastAPI and Pandas.</p>
                </div>
                <a className="land-link" href={GITHUB_URL} target="_blank" rel="noreferrer">GitHub</a>
            </footer>
        </div>
    );
}

export default Landing;
