const API = "https://6b0c42304c1437f1e5150778.mockapi.io/books";
const booksContainer = document.querySelector("#books");
const form = document.querySelector("#book-form")
const message = document.querySelector("#message");

const request = async (url, method = "GET", body) => {
    const options = {
        method,
        headers: {
            "Content-Type": "application/json"
        }
    };

    if (body !== undefined) {
        options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);

    if (!response.ok) {
        throw new Error(`Ошибка: ${response.status}`);
    }

    return response.json();
};

export const getBooks = (query = "") => {
    return request(`${API}?${query}`);
};

export const createBook = (book) => {
    return request(API, "POST", book);
};

export const updateBook = (id, book) => {
    return request(`${API}/${id}`, "PUT", book);
};

export const deleteBook = (id) => {
    return request(`${API}/${id}`, "DELETE");
};

