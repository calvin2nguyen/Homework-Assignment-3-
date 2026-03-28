import { useEffect, useState } from "react";
import "./App.css";

const API_KEY = process.env.REACT_APP_API_KEY;
const API_URL = "https://api.themoviedb.org/3";

export default function App() {
  const [loading, setLoading] = useState(false);
  const [movies, setMovies] = useState([]);
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  async function fetchMovies(searchTerm = "", pageNumber = 1) {
    setLoading(true);

    try {
      let url = "";

      if (searchTerm.trim() !== "") {
        url = `${API_URL}/search/movie?api_key=${API_KEY}&query=${searchTerm}&page=${pageNumber}`;
      } else {
        url = `${API_URL}/movie/popular?api_key=${API_KEY}&page=${pageNumber}`;
      }

      const res = await fetch(url);
      const data = await res.json();

      setMovies(data.results || []);
      setTotalPages(data.total_pages ? Math.min(data.total_pages, 10) : 1);
    } catch (error) {
      setMovies([]);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }
// eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    fetchMovies("", 1);
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setPage(1);
      fetchMovies(query, 1);
    }, 400);

    return () => clearTimeout(timeout);
  }, [query]);

  useEffect(() => {
    fetchMovies(query, page);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  let sortedMovies = [...movies];

  if (sortBy === "title") {
    sortedMovies.sort((a, b) => a.title.localeCompare(b.title));
  } else if (sortBy === "rating") {
    sortedMovies.sort((a, b) => b.vote_average - a.vote_average);
  } else if (sortBy === "release") {
    sortedMovies.sort(
      (a, b) => new Date(b.release_date || 0) - new Date(a.release_date || 0)
    );
  }

  function goToPreviousPage() {
    if (page > 1) {
      setPage(page - 1);
    }
  }

  function goToNextPage() {
    if (page < totalPages) {
      setPage(page + 1);
    }
  }

  return (
    <div className="app">
      <header className="banner">
        <h1>Movie Explorer</h1>
      </header>

      <section className="controls">
        <div className="controls-form">
          <input
            type="text"
            placeholder="Search for a movie..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="">Sort By</option>
            <option value="title">Title A-Z</option>
            <option value="rating">Highest Rating</option>
            <option value="release">Newest Release</option>
          </select>
        </div>
      </section>

      <div className="movies-container">
        {loading ? (
          <p className="status">Loading...</p>
        ) : sortedMovies.length === 0 ? (
          <p className="status">No movies found.</p>
        ) : (
          sortedMovies.map((movie) => (
            <div className="movie-card" key={movie.id}>
              <img
                src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                alt={movie.title}
              />
              <h2>{movie.title}</h2>

              <p className="release-date">
                Release Date: {movie.release_date || "Not Available"}
              </p>

              <p className="rating">
                Rating: {movie.vote_average ? movie.vote_average.toFixed(3) : "Not Available"}
              </p>
            </div>
          ))
        )}
      </div>

      {!loading && sortedMovies.length > 0 && (
        <div className="pagination">
          <button onClick={goToPreviousPage} disabled={page === 1}>
            Previous
          </button>

          <p>
            Page {page} of {totalPages}
          </p>

          <button onClick={goToNextPage} disabled={page === totalPages}>
            Next
          </button>
        </div>
      )}
    </div>
  );
}