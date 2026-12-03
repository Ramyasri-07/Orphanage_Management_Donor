import { Link } from "react-router-dom";
import { Brand, Icon, StatCard } from "../components/ui";

const heroImage = "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1400&q=85";

export default function Home() {
    return (
        <div className="hb-home">
            <header className="hb-home-header">
                <div className="hb-shell hb-header-inner">
                    <Brand compact />
                    <nav className="hb-nav" aria-label="Website sections">
                        <a href="#home">Home</a>
                        <a href="#about">About</a>
                        <a href="#how-it-works">How it works</a>
                        <a href="#contact">Contact</a>
                    </nav>
                    <div className="hb-header-actions">
                        <Link className="hb-button hb-button-quiet hb-button-small" to="/ngo-auth">NGO access</Link>
                        <Link className="hb-button hb-button-outline hb-button-small" to="/orphanage-auth">Orphanage</Link>
                        <Link className="hb-button hb-button-primary hb-button-small" to="/donor-auth">Donate now</Link>
                    </div>
                </div>
            </header>

            <main>
                <section className="hb-home-hero" id="home">
                    <div className="hb-shell hb-hero-grid">
                        <div className="hb-hero-copy">
                            <p className="hb-eyebrow">Transparent giving. Lasting change.</p>
                            <h1>Build a bridge between compassion and real needs.</h1>
                            <p>HopeBridge connects donors with verified children and organizations, so every contribution is clear, secure, and meaningful.</p>
                            <div className="hb-hero-actions">
                                <Link className="hb-button hb-button-primary" to="/donor-auth">Start supporting <Icon name="arrow" size={17} /></Link>
                                <a className="hb-button hb-button-quiet" href="#how-it-works">See how it works</a>
                            </div>
                            <div className="hb-trust-inline"><span><Icon name="shield" size={16} /> Verified requests</span><span><Icon name="card" size={16} /> Secure payments</span></div>
                        </div>
                        <div className="hb-hero-visual">
                            <img src={heroImage} alt="Children learning together" />
                            <div className="hb-hero-note"><span><Icon name="heart" /></span><div><strong>Give with confidence</strong><small>Each request is reviewed before it becomes visible.</small></div></div>
                        </div>
                    </div>
                </section>

                <section className="hb-shell hb-home-stats" aria-label="Platform impact">
                    <StatCard icon="users" label="Donor community" value="Growing" note="People giving with purpose" />
                    <StatCard icon="building" label="Verified partners" value="Trusted" note="Organizations are reviewed" />
                    <StatCard icon="target" label="Focused support" value="Direct" note="Donate to a specific need" />
                    <StatCard icon="shield" label="Payment protection" value="Secure" note="Razorpay checkout" />
                </section>

                <section className="hb-section" id="about">
                    <div className="hb-shell hb-split-section">
                        <div><p className="hb-eyebrow">Our mission</p><h2>Make generosity accountable and easy to understand.</h2></div>
                        <div><p>Donors should know where help is needed. Organizations should have a clear way to present urgent requests. HopeBridge brings both sides together with structured review, visible progress, and a consistent record of support.</p><Link className="hb-text-link" to="/donor-auth">Explore verified causes <Icon name="arrow" size={16} /></Link></div>
                    </div>
                </section>

                <section className="hb-section hb-section-tinted" id="how-it-works">
                    <div className="hb-shell">
                        <div className="hb-section-heading"><p className="hb-eyebrow">How it works</p><h2>A clear path from request to impact.</h2><p>Simple roles keep every part of the process organized.</p></div>
                        <div className="hb-process-grid">
                            <article><span>01</span><Icon name="document" size={26} /><h3>Submit a request</h3><p>Orphanages share a specific need with supporting details.</p></article>
                            <article><span>02</span><Icon name="shield" size={26} /><h3>Review and verify</h3><p>Administrators evaluate requests before public approval.</p></article>
                            <article><span>03</span><Icon name="heart" size={26} /><h3>Support securely</h3><p>Donors choose a cause and complete payment with Razorpay.</p></article>
                        </div>
                    </div>
                </section>

                <section className="hb-cta-section">
                    <div className="hb-shell hb-cta-card"><div><p className="hb-eyebrow">Ready to help?</p><h2>Your contribution can move a verified need forward today.</h2></div><Link className="hb-button hb-button-light" to="/donor-auth">View causes <Icon name="arrow" size={17} /></Link></div>
                </section>
            </main>

            <footer className="hb-footer" id="contact">
                <div className="hb-shell hb-footer-inner"><div><Brand compact /><p>Transparent support for children and organizations.</p></div><div><strong>Access</strong><Link to="/donor-auth">Donor sign in</Link><Link to="/orphanage-auth">Orphanage sign in</Link><Link to="/ngo-auth">NGO sign in</Link></div><div><strong>Administration</strong><Link to="/admin">Admin login</Link><span>Secure review workspace</span></div></div>
                <div className="hb-shell hb-footer-bottom">© {new Date().getFullYear()} HopeBridge. Built for responsible giving.</div>
            </footer>
        </div>
    );
}
