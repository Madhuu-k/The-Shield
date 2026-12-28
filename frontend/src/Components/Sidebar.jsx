function Sidebar({ pages, activeId }) {
    return (
        <nav className="sidebar" aria-label="Main">
            {pages.map((page, index) => (
                <a
                    key={page.id}
                    href={`#/${page.id}`}
                    className={page.id === activeId ? "nav-link active" : "nav-link"}
                    aria-current={page.id === activeId ? "page" : undefined}
                >
                    <span className="nav-index">0{index + 1}</span>
                    {page.label}
                </a>
            ))}
        </nav>
    );
}

export default Sidebar;
