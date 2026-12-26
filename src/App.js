import { useEffect, useState, useMemo } from "react";
import axios from "axios";
import api from "./api";
function App() {
    const [data, setData] = useState([]);
    const [inputValue, setInputValue] = useState("");
    const [debValue, setDebValue] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [deletingId, setDeletingId] = useState(null)

    useEffect(() => {

        const controller = new AbortController();

        async function request() {
            try {
                setIsLoading(true);
                setError(null);
                const res = await api.get("/users", {
                    signal: controller.signal,
                });
                setData(res.data);
            } catch (err) {
                if (axios.isCancel(err)) return;
                setError(err.message)
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            }
        }

        request();
        return () => controller.abort();
    }, []);

    useEffect(() => {
        const time = setTimeout(() => {
            setDebValue(inputValue);
        }, 500);

        return () => clearTimeout(time);
    }, [inputValue]);


    const finalUsers = useMemo(() => {
        const query = debValue.trim().toLowerCase();
        if (!query) return data;

        return data.filter((user) => user.name?.toLowerCase().includes(query));
    }, [data, debValue]);


    async function deleteHandle(id) {
        if (deletingId) return
        try {
            setDeletingId(id)
            setError(null)
            await api.delete(`/users/${id}`)

            setData((prev) => prev.filter(item => item.id !== id))
        } catch (err) {
            setError(err.message)
        } finally {
            setDeletingId(null)
        }
    }
    if (isLoading) return <p>Loading...</p>;
    return (
        <div>
            {error && <h3>{error}</h3>}

            <div>
                <input
                    type="text"
                    onChange={(e) => setInputValue(e.target.value)}
                    value={inputValue}
                />

            </div>


            {finalUsers.map((user) => (
                <div key={user.id}>
                    <p>
                        <span>{user.name}</span>
                    </p>
                    <button onClick={() => deleteHandle(user.id)} disabled={deletingId === user.id}>
                        {deletingId === user.id ? "deleting..." : "delete"}
                    </button>
                </div>
            ))}
        </div>
    );
}

export default App;
