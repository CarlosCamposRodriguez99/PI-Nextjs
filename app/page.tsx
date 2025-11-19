"use client";

import { useEffect, useState, FormEvent } from "react";
import axios from "axios";
import Image from "next/image";

interface Character {
  id: number;
  name: string;
  status: "Alive" | "Dead" | "unknown";
  species: string;
  gender: string;
  image: string;
  origin: {
    name: string;
  };
  location: {
    name: string;
  };
}

interface Info {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
}

interface ApiResponse {
  info: Info;
  results: Character[];
}

const api = axios.create({
  baseURL: "https://rickandmortyapi.com/api",
});

export default function HomePage() {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [search, setSearch] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const fetchCharacters = async (pageNumber: number, nameFilter: string) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get<ApiResponse>("/character", {
        params: {
          page: pageNumber,
          name: nameFilter || undefined,
        },
      });

      setCharacters(response.data.results || []);
      setTotalPages(response.data.info?.pages || 1);
    } catch (error: unknown) {
      // Si es error de Axios y es 404 (no hay resultados)
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        setCharacters([]);
        setError("No se encontraron personajes con ese nombre.");
        setLoading(false);
        return;
      }

      // Otros errores (red, servidor, etc.)
      console.error(error);
      setCharacters([]);
      setError("Ocurrió un error al cargar los datos.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCharacters(page, search);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPage(1);
    fetchCharacters(1, search);
  };

  const handleClear = () => {
    setSearch("");
    setPage(1);
    fetchCharacters(1, "");
  };

  const handleNextPage = () => {
    if (totalPages && page < totalPages) {
      setPage((prev) => prev + 1);
    }
  };

  const handlePrevPage = () => {
    if (page > 1) {
      setPage((prev) => prev - 1);
    }
  };

  const getStatusBadgeClass = (status: Character["status"]) => {
    if (status === "Alive") return "badge badge-green";
    if (status === "Dead") return "badge badge-red";
    return "badge badge-gray";
  };

  const getStatusDotClass = (status: Character["status"]) => {
    if (status === "Alive") return "status-dot dot-alive";
    if (status === "Dead") return "status-dot dot-dead";
    return "status-dot dot-unknown";
  };

  return (
    <div className="app-container">
      <h1 className="app-title">Rick and Morty – Explorador de personajes</h1>
      <p className="app-subtitle">
        Aplicación en Next.js que consume la API pública de Rick and Morty
        utilizando Axios.
      </p>

      <form className="search-bar" onSubmit={handleSearchSubmit}>
        <input
          type="text"
          className="search-input"
          placeholder="Buscar por nombre (ej. Rick, Morty, Summer)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="btn btn-primary" type="submit" disabled={loading}>
          Buscar
        </button>
        <button
          className="btn btn-outline"
          type="button"
          onClick={handleClear}
          disabled={loading && !search}
        >
          Limpiar
        </button>
      </form>

      {error && <div className="alert alert-error">{error}</div>}

      {loading && <div className="loading">Cargando personajes...</div>}

      {!loading && characters.length === 0 && !error && (
        <div className="alert alert-info">No hay personajes para mostrar.</div>
      )}

      <div className="cards-grid">
        {characters.map((char) => (
          <article className="card" key={char.id}>
            <Image
              src={char.image}
              alt={char.name}
              width={300}
              height={300}
              style={{ width: "100%", height: "200px", objectFit: "cover" }}
            />
            <div className="card-body">
              <h2 className="card-title">{char.name}</h2>
              <p className="card-sub">
                <span className={getStatusDotClass(char.status)} />{" "}
                {char.status} • {char.species}
              </p>

              <div className="badges-row">
                <span className={getStatusBadgeClass(char.status)}>
                  Estado: {char.status}
                </span>
                <span className="badge">Especie: {char.species}</span>
                {char.gender && (
                  <span className="badge">Género: {char.gender}</span>
                )}
              </div>

              <div className="info-row">
                <span>Origen: {char.origin?.name || "Desconocido"}</span>
                <span>Ubicación: {char.location?.name || "Desconocida"}</span>
              </div>
            </div>
          </article>
        ))}
      </div>

      {characters.length > 0 && (
        <div className="pagination">
          <button
            className="btn btn-outline"
            onClick={handlePrevPage}
            disabled={page === 1 || loading}
          >
            Anterior
          </button>
          <span>
            Página {page} {totalPages ? `de ${totalPages}` : ""}
          </span>
          <button
            className="btn btn-outline"
            onClick={handleNextPage}
            disabled={loading || (totalPages !== null && page >= totalPages)}
          >
            Siguiente
          </button>
        </div>
      )}

      <div className="footer-info">
        <p>
          Datos obtenidos desde la API pública de Rick and Morty:{" "}
          <a
            href="https://rickandmortyapi.com/"
            target="_blank"
            rel="noreferrer"
          >
            https://rickandmortyapi.com/
          </a>
        </p>
        <p>Desarrollado con Next.js y Axios como producto integrador.</p>
      </div>
    </div>
  );
}
