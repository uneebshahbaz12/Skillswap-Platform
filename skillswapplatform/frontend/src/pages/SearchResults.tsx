import * as React from "react";
import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "../components/Navbar"; // Use Navbar for authenticated page

interface SearchResult {
  type: "Skill" | "User";
  id: number;
  name: string;
  description?: string;
  user?: { id: number; name: string };
}

function SearchResults() {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const location = useLocation();
  const query = new URLSearchParams(location.search).get("q") || "";

  useEffect(() => {
    async function search() {
      if (!query) return;
      setLoading(true);
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await response.json();
        setResults(data);
      } catch (err) {
        setError("Failed to search. Please try again.");
      } finally {
        setLoading(false);
      }
    }
    search();
  }, [query]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="pt-16 pb-8 px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold text-gray-800 mb-6">
            Search Results for "{query}"
          </h1>
          {loading && <p className="text-gray-600">Searching...</p>}
          {error && <p className="text-red-500">{error}</p>}
          {!loading && !error && results.length === 0 && (
            <p className="text-gray-600">No results found.</p>
          )}
          <div className="grid gap-4 md:grid-cols-2">
            {results.map(result => (
              <div key={result.id} className="p-4 bg-white rounded-lg shadow-md hover:bg-indigo-50 transition">
                <h2 className="text-lg font-medium text-gray-800">
                  {result.type === "Skill" ? result.name : result.name}
                </h2>
                {result.type === "Skill" && result.user && (
                  <p className="text-sm text-gray-600">Offered by: {result.user.name}</p>
                )}
                {result.description && (
                  <p className="text-sm text-gray-600">{result.description}</p>
                )}
                <a
                  href={result.type === "Skill" ? `/skills/${result.id}` : `/users/${result.id}`}
                  className="mt-2 inline-block text-purple-500 hover:underline"
                >
                  View {result.type === "Skill" ? "Skill" : "Profile"}
                </a>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

export default SearchResults;