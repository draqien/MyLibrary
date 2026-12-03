const booksContainer = document.querySelector("#books");
const form = document.querySelector("#book-form")
const message = document.querySelector("#message");

import {
    getBooks as getBooksFromAPI,
    createBook,
    updateBook,
    deleteBook
} from "./api.js";

const getBooks = async (reset = false) => {
    if (isLoading) return;

    if (reset) {
        currentPage = 1;
        hasMore = true;
        booksContainer.innerHTML = "";
        message.textContent = "";
        loadMoreBtn.style.display = "block";
    }

    if (!hasMore) return;

    isLoading = true;

    const params = createParams();
    
    try {
        const data = await getBooksFromAPI(params.toString());

        if (data.length === 0) {
            hasMore = false;
            loadMoreBtn.style.display = "none";

            if (currentPage === 1) {
                message.textContent = "Ничего не найдено";
            }

            return;
        }

        data.forEach(book => {
            renderBook(book);
        });

        if (data.length < LIMIT) {
            hasMore = false;
            loadMoreBtn.style.display = "none";
        } else {
            loadMoreBtn.style.display = "block";
        }

    } catch (err) {
        if (err.message.includes("404")) {
            hasMore = false;
            loadMoreBtn.style.display = "none";

            if (currentPage === 1) {
                message.textContent = "Ничего не найдено";
            }
        } else {
            console.error("Ошибка:", err);
            message.textContent = "Ошибка загрузки книг";
        }
    } finally {
        isLoading = false;
    }
};

const renderBook = (book) => {
    const card = document.createElement("div");
    card.className = "book-card";

    const title = document.createElement("h3");
    title.textContent = book.title;

    const author = document.createElement("p");
    author.textContent = `Автор: ${book.author}`;

    const year = document.createElement("p");
    year.textContent = `Год: ${book.year}`;

    const status = document.createElement("p");
    status.textContent = book.isRead ? "Прочитана" : "Не прочитана";

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Удалить";

    const toggleBtn = document.createElement("button");
    toggleBtn.textContent = book.isRead ? "Не прочитана" : "Прочитана";

    card.append(title, author, year, status, toggleBtn, deleteBtn);
    booksContainer.append(card);

    deleteBtn.addEventListener("click", async () => {
        try {
            await deleteBook(book.id);
            card.remove();
        } catch (err) {
            console.error(err);
            alert("Не удалось удалить книгу");
        }
    });

    toggleBtn.addEventListener("click", async () => {
        const newStatus = !book.isRead;

        try {
            const updatedBook = await updateBook(book.id, {
                isRead: newStatus
            });

            book.isRead = updatedBook.isRead;

            status.textContent = book.isRead ? "Прочитана" : "Не прочитана";
            toggleBtn.textContent = book.isRead ? "Не прочитана" : "Прочитана";

        } catch (err) {
            console.error(err);
            alert("Не удалось изменить статус книги");
        }
    });
};

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const data = Object.fromEntries(formData);

    data.year = Number(data.year);
    data.isRead = form.querySelector('[name="isRead"]').checked;

    try {
        await createBook(data);

        form.reset();
        getBooks(true);
    } catch (err) {
        console.error("Ошибка:", err);
    }
});
// Какого типа получился year: число или строка? Почему?
// Year изначально получился строкой, так как formData получает данные с html в строковом варианте
// Что лежит в isRead, если чекбокс не отмечен?
// Само по себе там ничего не лежит, если checkbox не отмечен, но мы вручную добавляем с помощью checked и поэтому теперь там false

const filter = document.querySelector("#read-filters")
const searchInput = document.querySelector("#search")
const sortBy = document.querySelector("#sort-by")
const sortOrder = document.querySelector("#sort-order")
const loadMoreBtn = document.querySelector("#load-more-btn")

const LIMIT = 5;
let currentPage = 1;
let hasMore = true;
let isLoading = false;

const createParams = () => {
    const params = new URLSearchParams();

    params.set("page", currentPage);
    params.set("limit", LIMIT);

    if (filter.value !== "all") {
        params.set("isRead", filter.value);
    }
    if (searchInput.value.trim() !== "") {
        params.set("search", searchInput.value.trim());
    }
    if (sortBy.value !== "") {
        params.set("sortBy", sortBy.value);
        params.set("order", sortOrder.value);
    }
    
    return params;
}

filter.addEventListener("change", () => {
    getBooks(true);
});
searchInput.addEventListener("input", () => {
    getBooks(true);
});
sortBy.addEventListener("change", () => {
    getBooks(true);
});
sortOrder.addEventListener("change", () => {
    getBooks(true);
});
loadMoreBtn.addEventListener("click", () => {
    currentPage++;
    getBooks();
});

//  Проверка ошибок: временно отправьте DELETE на /books/99999.
//    - Что пришло в Network? ошибка 404
//    - Сработал ли catch? да, сработал
//    - Почему? Потому что проверка if (!response.ok) вручную создает ошибку и она переходит к catch
getBooks(true);