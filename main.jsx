import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  AlertCircle,
  BarChart3,
  BookOpen,
  Bookmark,
  BookmarkCheck,
  BookMarked,
  Clock3,
  Copy,
  Crown,
  DollarSign,
  ExternalLink,
  Film,
  Flame,
  Gem,
  Heart,
  Languages,
  Loader2,
  Mail,
  Mic2,
  Search,
  ShoppingBag,
  Share2,
  Shuffle,
  Sparkles,
  Star,
  TrendingUp,
  Trophy,
  UserRoundSearch,
  Users,
  X,
} from "lucide-react";
import "./styles.css";

const quickSearches = ["Naruto", "Levi", "Luffy", "Mikasa", "Gojo"];
const discoveryPool = ["Saitama", "Nezuko", "Eren", "Sakura", "Tanjiro", "Itachi"];
const trendingSearches = ["Satoru Gojo", "Levi Ackerman", "Monkey D. Luffy", "Roronoa Zoro"];
const searchSignals = ["Voice actors", "Anime roles", "Manga roles", "Fan favorites"];
const defaultBusiness = {
  searches: 0,
  proClicks: 0,
  sponsorClicks: 0,
  waitlist: [],
};

function compactNumber(value) {
  if (!value && value !== 0) return "Unknown";
  return new Intl.NumberFormat("en", { notation: "compact" }).format(value);
}

function cleanAbout(text) {
  if (!text) return "No description found for this character yet.";
  const textarea = document.createElement("textarea");
  textarea.innerHTML = text.replace(/\n+/g, " ");
  return textarea.value.slice(0, 620);
}

function loadStorage(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [query, setQuery] = useState("");
  const [character, setCharacter] = useState(null);
  const [results, setResults] = useState([]);
  const [favorites, setFavorites] = useState(() => loadStorage("anime:favorites", []));
  const [recent, setRecent] = useState(() => loadStorage("anime:recent", []));
  const [details, setDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const [siteCopied, setSiteCopied] = useState("");
  const [email, setEmail] = useState("");
  const [business, setBusiness] = useState(() =>
    loadStorage("anime:business", defaultBusiness)
  );
  const [ownerOpen, setOwnerOpen] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const favoriteIds = useMemo(
    () => new Set(favorites.map((favorite) => favorite.mal_id)),
    [favorites]
  );
  const isFavorite = character ? favoriteIds.has(character.mal_id) : false;

  useEffect(() => {
    localStorage.setItem("anime:favorites", JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem("anime:recent", JSON.stringify(recent));
  }, [recent]);

  useEffect(() => {
    localStorage.setItem("anime:business", JSON.stringify(business));
  }, [business]);

  useEffect(() => {
    if (!character?.mal_id) {
      setDetails(null);
      return;
    }

    const controller = new AbortController();

    async function fetchDetails() {
      setDetailsLoading(true);
      setDetails(null);

      try {
        const response = await fetch(
          `https://api.jikan.moe/v4/characters/${character.mal_id}/full`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Character details failed");
        }

        const data = await response.json();
        setDetails(data.data ?? null);
      } catch (detailsError) {
        if (detailsError.name !== "AbortError") {
          console.error(detailsError);
        }
      } finally {
        if (!controller.signal.aborted) {
          setDetailsLoading(false);
        }
      }
    }

    fetchDetails();
    return () => controller.abort();
  }, [character?.mal_id]);

  const searchCharacter = async (overrideQuery) => {
    const searchTerm = (overrideQuery ?? query).trim();
    if (!searchTerm || loading) return;

    setQuery(searchTerm);
    setLoading(true);
    setError("");
    setCopied("");
    setHasSearched(true);
    setBusiness((data) => ({ ...data, searches: data.searches + 1 }));

    try {
      const response = await fetch(
        `https://api.jikan.moe/v4/characters?q=${encodeURIComponent(
          searchTerm
        )}&limit=8&order_by=favorites&sort=desc`
      );

      if (!response.ok) {
        throw new Error("Character search failed");
      }

      const data = await response.json();
      const matches = data.data ?? [];
      setResults(matches);
      setCharacter(matches[0] ?? null);
      setRecent((items) => [searchTerm, ...items.filter((item) => item !== searchTerm)].slice(0, 6));
    } catch (searchError) {
      console.error(searchError);
      setResults([]);
      setCharacter(null);
      setError("Something went wrong while searching. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    searchCharacter();
  };

  const toggleFavorite = () => {
    if (!character) return;

    setFavorites((items) => {
      if (items.some((item) => item.mal_id === character.mal_id)) {
        return items.filter((item) => item.mal_id !== character.mal_id);
      }

      return [
        {
          mal_id: character.mal_id,
          name: character.name,
          image: character.images?.jpg?.image_url,
          favorites: character.favorites,
        },
        ...items,
      ].slice(0, 8);
    });
  };

  const copyProfileLink = async () => {
    if (!character?.url) return;

    try {
      await navigator.clipboard.writeText(character.url);
      setCopied("Profile link copied.");
    } catch {
      setCopied("Copy unavailable in this browser.");
    }

    window.setTimeout(() => setCopied(""), 1600);
  };

  const shareSite = async () => {
    const shareData = {
      title: "Anime Finder Pro",
      text: "Search anime characters, voice actors, appearances, and fan favorites.",
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        setSiteCopied("Share sheet opened.");
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setSiteCopied("Site link copied.");
      }
    } catch {
      setSiteCopied("Sharing unavailable here.");
    }

    window.setTimeout(() => setSiteCopied(""), 1600);
  };

  const discoverRandom = () => {
    const name = discoveryPool[Math.floor(Math.random() * discoveryPool.length)];
    searchCharacter(name);
  };

  const openUpgrade = () => {
    setBusiness((data) => ({ ...data, proClicks: data.proClicks + 1 }));
    setUpgradeOpen(true);
  };

  const trackSponsor = () => {
    setBusiness((data) => ({ ...data, sponsorClicks: data.sponsorClicks + 1 }));
  };

  const joinWaitlist = (event) => {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) return;

    setBusiness((data) => ({
      ...data,
      waitlist: [normalizedEmail, ...data.waitlist.filter((item) => item !== normalizedEmail)].slice(0, 20),
    }));
    setEmail("");
  };

  return (
    <main className="app-shell">
      <section className="hero-panel" aria-label="Anime character search">
        <div className="hero-copy">
          <span className="eyebrow">
            <Sparkles size={16} />
            Premium anime finder
          </span>
          <h1>Find your favorite anime character</h1>
          <p>Heroes, rivals, mentors, legends. One name opens the profile.</p>
          <div className="signal-row" aria-label="Popular profile signals">
            {searchSignals.map((signal) => (
              <span key={signal}>{signal}</span>
            ))}
          </div>
          <div className="hero-actions">
            <button type="button" onClick={openUpgrade}>
              <Crown size={18} />
              Go Pro
            </button>
            <button type="button" onClick={() => setOwnerOpen((open) => !open)}>
              <BarChart3 size={18} />
              Owner
            </button>
          </div>
        </div>

        <div className="search-stack">
          <form className="search-card" onSubmit={handleSubmit}>
            <label htmlFor="character-search">Character name</label>
            <div className="search-row">
              <Search className="search-icon" size={21} />
              <input
                id="character-search"
                type="text"
                placeholder="Try Naruto, Gojo, Levi..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <button type="submit" disabled={loading || !query.trim()}>
                {loading ? (
                  <>
                    <Loader2 className="spin" size={18} />
                    Searching
                  </>
                ) : (
                  <>
                    <UserRoundSearch size={18} />
                    Search
                  </>
                )}
              </button>
            </div>

            <div className="quick-searches" aria-label="Popular searches">
              {quickSearches.map((name) => (
                <button
                  type="button"
                  key={name}
                  onClick={() => searchCharacter(name)}
                  disabled={loading}
                >
                  {name}
                </button>
              ))}
              <button type="button" onClick={discoverRandom} disabled={loading}>
                <Shuffle size={15} />
                Random
              </button>
            </div>
          </form>

          <div className="premium-strip">
            <div>
              <Users size={18} />
              <strong>{results.length || 8}</strong>
              <span>{results.length ? "matches" : "max results"}</span>
            </div>
            <div>
              <Bookmark size={18} />
              <strong>{favorites.length}</strong>
              <span>saved</span>
            </div>
            <div>
              <Clock3 size={18} />
              <strong>{recent.length}</strong>
              <span>recent</span>
            </div>
          </div>
        </div>
      </section>

      <section className="discovery-panel" aria-label="Trending anime searches">
        <div className="discovery-copy">
          <span className="eyebrow">
            <Flame size={16} />
            Trending now
          </span>
          <h2>Searches people already know</h2>
          <p>Built around names fans actually type, with share-ready pages for launch.</p>
        </div>

        <div className="trend-grid">
          {trendingSearches.map((name) => (
            <button type="button" key={name} onClick={() => searchCharacter(name)}>
              <Sparkles size={16} />
              {name}
            </button>
          ))}
          <button type="button" className="share-button" onClick={shareSite}>
            <Share2 size={16} />
            Share Site
          </button>
        </div>

        {siteCopied && <p className="share-note">{siteCopied}</p>}
      </section>

      <section className="earning-panel" aria-label="Earning options">
        <article className="earning-card pro-card">
          <span>
            <Gem size={17} />
            Pro Pass
          </span>
          <h2>$4.99/mo</h2>
          <p>Ad-light browsing, saved collections, profile notes, and early feature access.</p>
          <button type="button" onClick={openUpgrade}>
            <Crown size={18} />
            Upgrade
          </button>
        </article>

        <article className="earning-card sponsor-card">
          <span>
            <ShoppingBag size={17} />
            Featured Drop
          </span>
          <h2>Anime merch picks</h2>
          <p>Curated figures, manga box sets, desk gear, and fan collectibles.</p>
          <a
            href="https://www.amazon.com/s?k=anime+figures"
            target="_blank"
            rel="noreferrer"
            onClick={trackSponsor}
          >
            <ExternalLink size={18} />
            View Drop
          </a>
        </article>

        <form className="earning-card lead-card" onSubmit={joinWaitlist}>
          <span>
            <Mail size={17} />
            Fan Club
          </span>
          <h2>Get updates</h2>
          <div className="lead-row">
            <input
              type="email"
              placeholder="email@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            <button type="submit">Join</button>
          </div>
        </form>
      </section>

      {ownerOpen && (
        <section className="owner-panel" aria-label="Owner dashboard">
          <div className="panel-heading">
            <h2>Owner Dashboard</h2>
            <button type="button" onClick={() => setOwnerOpen(false)}>
              Close
            </button>
          </div>
          <div className="owner-grid">
            <Metric icon={<Search size={18} />} label="Searches" value={business.searches} />
            <Metric icon={<Crown size={18} />} label="Pro clicks" value={business.proClicks} />
            <Metric icon={<ShoppingBag size={18} />} label="Sponsor clicks" value={business.sponsorClicks} />
            <Metric icon={<Mail size={18} />} label="Waitlist" value={business.waitlist.length} />
          </div>
          <div className="owner-note">
            <TrendingUp size={18} />
            <span>Next step: connect Stripe for Pro and replace the merch link with your affiliate ID.</span>
          </div>
        </section>
      )}

      {(favorites.length > 0 || recent.length > 0) && (
        <section className="library-panel" aria-label="Saved and recent searches">
          {favorites.length > 0 && (
            <div>
              <div className="panel-heading">
                <h2>Saved</h2>
                <button type="button" onClick={() => setFavorites([])}>
                  Clear
                </button>
              </div>
              <div className="mini-list">
                {favorites.map((favorite) => (
                  <button
                    key={favorite.mal_id}
                    onClick={() => searchCharacter(favorite.name)}
                    type="button"
                  >
                    <img src={favorite.image} alt="" />
                    <span>{favorite.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {recent.length > 0 && (
            <div>
              <div className="panel-heading">
                <h2>Recent</h2>
                <button type="button" onClick={() => setRecent([])}>
                  Clear
                </button>
              </div>
              <div className="recent-list">
                {recent.map((item) => (
                  <button key={item} onClick={() => searchCharacter(item)} type="button">
                    <Clock3 size={15} />
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      <section className="result-zone" aria-live="polite">
        {error && (
          <div className="message-panel error">
            <AlertCircle size={22} />
            <p>{error}</p>
          </div>
        )}

        {loading && (
          <div className="message-panel">
            <Loader2 className="spin" size={26} />
            <p>Searching the anime universe...</p>
          </div>
        )}

        {!loading && !error && !character && hasSearched && (
          <div className="message-panel">
            <BookOpen size={24} />
            <p>No character found. Try a different spelling or another name.</p>
          </div>
        )}

        {!loading && !error && !character && !hasSearched && (
          <div className="empty-state">
            <div className="empty-icon">
              <Star size={34} />
            </div>
            <h2>Ready when you are</h2>
            <p>No profile selected yet.</p>
          </div>
        )}

        {!loading && character && (
          <>
            {results.length > 1 && (
              <div className="match-rail" aria-label="Search matches">
                {results.map((match) => (
                  <button
                    type="button"
                    key={match.mal_id}
                    className={match.mal_id === character.mal_id ? "active" : ""}
                    onClick={() => {
                      setCopied("");
                      setCharacter(match);
                    }}
                  >
                    <img src={match.images?.jpg?.image_url} alt="" />
                    <span>{match.name}</span>
                  </button>
                ))}
              </div>
            )}

            <article className="character-card">
              <div className="poster-wrap">
                <img
                  src={
                    character.images?.jpg?.large_image_url ||
                    character.images?.jpg?.image_url
                  }
                  alt={character.name}
                />
              </div>

              <div className="character-details">
                <div className="title-row">
                  <div>
                    <span className="profile-label">Character profile</span>
                    <h2>{character.name}</h2>
                    {character.name_kanji && (
                      <p className="kanji">{character.name_kanji}</p>
                    )}
                  </div>

                  <div className="action-row">
                    <button
                      className={isFavorite ? "profile-link saved" : "profile-link"}
                      onClick={toggleFavorite}
                      type="button"
                      aria-label={isFavorite ? "Remove saved character" : "Save character"}
                    >
                      {isFavorite ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
                    </button>
                    {character.url && (
                      <>
                        <button
                          className="profile-link"
                          onClick={copyProfileLink}
                          type="button"
                          aria-label={`Copy ${character.name} profile link`}
                        >
                          <Copy size={18} />
                        </button>
                        <a
                          className="profile-link"
                          href={character.url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Open ${character.name} on MyAnimeList`}
                        >
                          <ExternalLink size={18} />
                        </a>
                      </>
                    )}
                  </div>
                </div>

                {copied && <p className="copy-note">{copied}</p>}

                {character.nicknames?.length > 0 && (
                  <div className="nickname-row">
                    {character.nicknames.slice(0, 4).map((nickname) => (
                      <span key={nickname}>{nickname}</span>
                    ))}
                  </div>
                )}

                <div className="stats-grid">
                  <div>
                    <Heart size={19} />
                    <span>Favorites</span>
                    <strong>{compactNumber(character.favorites)}</strong>
                  </div>
                  <div>
                    <Trophy size={19} />
                    <span>MAL ID</span>
                    <strong>#{compactNumber(character.mal_id)}</strong>
                  </div>
                  <div>
                    <Film size={19} />
                    <span>Anime</span>
                    <strong>{details?.anime?.length ?? "-"}</strong>
                  </div>
                  <div>
                    <Mic2 size={19} />
                    <span>Voices</span>
                    <strong>{details?.voices?.length ?? "-"}</strong>
                  </div>
                </div>

                <p className="about-text">{cleanAbout(character.about)}</p>

                <div className="detail-panels">
                  <DetailPanel
                    icon={<Film size={17} />}
                    title="Anime Appearances"
                    loading={detailsLoading}
                    items={details?.anime?.slice(0, 4)}
                    emptyText="No anime appearances listed."
                    renderItem={(item) => (
                      <>
                        <img src={item.anime?.images?.jpg?.image_url} alt="" />
                        <span>
                          <strong>{item.anime?.title}</strong>
                          <small>{item.role}</small>
                        </span>
                      </>
                    )}
                  />

                  <DetailPanel
                    icon={<Mic2 size={17} />}
                    title="Voice Cast"
                    loading={detailsLoading}
                    items={details?.voices?.slice(0, 4)}
                    emptyText="No voice actors listed."
                    renderItem={(item) => (
                      <>
                        <img src={item.person?.images?.jpg?.image_url} alt="" />
                        <span>
                          <strong>{item.person?.name}</strong>
                          <small>
                            <Languages size={12} />
                            {item.language}
                          </small>
                        </span>
                      </>
                    )}
                  />

                  <DetailPanel
                    icon={<BookMarked size={17} />}
                    title="Manga"
                    loading={detailsLoading}
                    items={details?.manga?.slice(0, 4)}
                    emptyText="No manga appearances listed."
                    renderItem={(item) => (
                      <>
                        <img src={item.manga?.images?.jpg?.image_url} alt="" />
                        <span>
                          <strong>{item.manga?.title}</strong>
                          <small>{item.role}</small>
                        </span>
                      </>
                    )}
                  />
                </div>
              </div>
            </article>
          </>
        )}
      </section>

      {upgradeOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Upgrade to Pro">
          <section className="upgrade-modal">
            <button
              className="modal-close"
              type="button"
              onClick={() => setUpgradeOpen(false)}
              aria-label="Close upgrade modal"
            >
              <X size={20} />
            </button>
            <span className="eyebrow">
              <DollarSign size={16} />
              Monetization ready
            </span>
            <h2>Anime Finder Pro</h2>
            <p>Built for subscriptions, sponsor placements, and affiliate revenue.</p>
            <div className="price-row">
              <strong>$4.99</strong>
              <span>per month</span>
            </div>
            <div className="plan-list">
              <span>Unlimited saved collections</span>
              <span>Ad-light browsing</span>
              <span>Private notes and profile lists</span>
            </div>
            <button type="button" onClick={() => setUpgradeOpen(false)}>
              Start Pro
            </button>
          </section>
        </div>
      )}
    </main>
  );
}

function Metric({ icon, label, value }) {
  return (
    <div className="metric-card">
      {icon}
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}

function DetailPanel({ icon, title, loading, items = [], emptyText, renderItem }) {
  return (
    <section className="detail-panel">
      <div className="detail-heading">
        {icon}
        <h3>{title}</h3>
      </div>

      {loading && (
        <div className="detail-loading">
          <span />
          <span />
          <span />
        </div>
      )}

      {!loading && items.length === 0 && <p>{emptyText}</p>}

      {!loading &&
        items.map((item, index) => (
          <div className="detail-item" key={`${title}-${index}`}>
            {renderItem(item)}
          </div>
        ))}
    </section>
  );
}

createRoot(document.getElementById("root")).render(<App />);
