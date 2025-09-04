import { useState } from "react";

export default function useFetch(url, options) {
  const [loading, setLoading] = useState(false);

  const fetchData = async (body = null) => {
    setLoading(true);
    try {
      const res = await fetch(url, {
        ...options,
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : null,
      });
      return await res.json();
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  return { loading, fetchData };
}
