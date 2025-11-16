import React, { useEffect, useState } from 'react';
import './style.css';

const API_KEY = "f43ec82a5f24fe6190891894b7436c7a";

export default function App() {
  const [id, setId] = useState(550);
  const [details, setDetails] = useState(null);
  const [cast, setCast] = useState([]);
  const [similar, setSimilar] = useState([]);
  const [isSeries, setIsSeries] = useState(false);
  const [seasons, setSeasons] = useState([]);
  const [episodes, setEpisodes] = useState([]);
  const [selectedSeason, setSelectedSeason] = useState(1);

  useEffect(() => {
    load();
  }, [id]);

  async function load() {
    let res = await fetch(`https://api.themoviedb.org/3/movie/${id}?api_key=${API_KEY}`);
    let data = await res.json();

    if (data.success === false) {
      const tv = await fetch(`https://api.themoviedb.org/3/tv/${id}?api_key=${API_KEY}`);
      data = await tv.json();
      setIsSeries(true);
      setSeasons(data.seasons || []);
      loadEpisodes(1, data.id);
    } else {
      setIsSeries(false);
    }

    setDetails(data);

    const c = await fetch(`https://api.themoviedb.org/3/${isSeries ? "tv" : "movie"}/${id}/credits?api_key=${API_KEY}`);
    setCast((await c.json()).cast || []);

    const s = await fetch(`https://api.themoviedb.org/3/${isSeries ? "tv" : "movie"}/${id}/similar?api_key=${API_KEY}`);
    setSimilar((await s.json()).results || []);
  }

  async function loadEpisodes(season, showId = id) {
    const ep = await fetch(`https://api.themoviedb.org/3/tv/${showId}/season/${season}?api_key=${API_KEY}`);
    const data = await ep.json();
    setEpisodes(data.episodes || []);
  }

  return (
    <div className="page">
      {details && (
        <>
          <video className="video" controls src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"></video>

          <div className="info-box">
            <h1>{details.title || details.name}</h1>

            <div className="meta">
              <span>⭐ {details.vote_average}</span>
              <span>📅 {details.release_date || details.first_air_date}</span>
              <span>⏱ {details.runtime || details.episode_run_time?.[0]} min</span>
            </div>

            <p className="overview">{details.overview}</p>
          </div>

          {isSeries && (
            <div className="episodes-box">
              <h2>Episodes</h2>
              <select
                value={selectedSeason}
                onChange={(e) => {
                  setSelectedSeason(e.target.value);
                  loadEpisodes(e.target.value);
                }}
              >
                {seasons.map((s) => (
                  <option key={s.id} value={s.season_number}>
                    Season {s.season_number}
                  </option>
                ))}
              </select>

              <div className="episode-list">
                {episodes.map((ep) => (
                  <div className="ep-card" key={ep.id}>
                    <strong>Episode {ep.episode_number}:</strong> {ep.name}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="cast-box">
            <h2>Cast</h2>
            <div className="cast-grid">
              {cast.slice(0, 12).map((c) => (
                <div className="cast-card" key={c.id}>
                  <img src={`https://image.tmdb.org/t/p/w200${c.profile_path}`} />
                  <p>{c.name}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="suggestions-box">
            <h2>Suggestions</h2>
            <div className="suggest-grid">
              {similar.slice(0, 10).map((m) => (
                <div className="suggest-card" key={m.id} onClick={() => setId(m.id)}>
                  <img src={`https://image.tmdb.org/t/p/w200${m.poster_path}`} />
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}