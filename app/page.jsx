"use client";

import { useState } from "react";

export default function Page() {
  const [input, setInput] = useState("");
  const [ingredients, setIngredients] = useState([]);
  const [recipe, setRecipe] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const addIngredient = () => {
    const trimmed = input.trim();
    if (trimmed) {
      setIngredients(prev => [...prev, trimmed]);
      setInput("");
    }
  };

  const removeIngredient = (i) => {
    setIngredients(prev => prev.filter((_, idx) => idx !== i));
  };

  const submit = async () => {
    setError("");
    setRecipe("");
    if (ingredients.length === 0) {
      setError("Add at least one ingredient");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/recipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ingredients }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Server error");
      } else {
        setRecipe(data.recipe || "No recipe returned");
      }
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ padding: 24, fontFamily: "Arial, sans-serif" }}>
      <h1>Ingreedyent — Recipe from OpenAI</h1>

      <div style={{ marginBottom: 12 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addIngredient()}
          placeholder="Type an ingredient and press Enter or click Add"
          style={{ padding: "8px 10px", width: 300 }}
        />
        <button onClick={addIngredient} style={{ marginLeft: 8, padding: "8px 12px" }}>Add</button>
      </div>

      <div style={{ marginBottom: 12 }}>
        {ingredients.map((ing, i) => (
          <span key={i} style={{
            display: "inline-block", marginRight: 8, marginBottom: 8,
            padding: "6px 10px", background: "#eee", borderRadius: 999
          }}>
            {ing} <button onClick={() => removeIngredient(i)} style={{ marginLeft: 8 }}>x</button>
          </span>
        ))}
      </div>

      <div style={{ marginBottom: 12 }}>
        <button onClick={submit} disabled={loading} style={{ padding: "10px 14px" }}>
          {loading ? "Thinking..." : "Get Recipe"}
        </button>
      </div>

      {error && <div style={{ color: "red", marginBottom: 12 }}>{error}</div>}

      {recipe && (
        <div style={{ whiteSpace: "pre-wrap", border: "1px solid #ddd", padding: 12 }}>
          <h2>Recipe</h2>
          <div dangerouslySetInnerHTML={{ __html: recipe.replace(/\n/g, "<br/>") }} />
        </div>
      )}
    </main>
  );
}