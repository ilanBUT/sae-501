
import express from "express";

import { ressourceNameInApi } from "./utils.js";

const base = "messages";
const router = express.Router();

router.get(`/${base}/:id([a-f0-9]{24})`, async (req, res) => {
    try {
        const response = await fetch(
            `${res.locals.base_url}/api/${ressourceNameInApi.messages}/${req.params.id}`
        );

        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).render(
                "pages/back-end/messages/detail.njk",
                {
                    message: null,
                    list_errors: data.list_errors || ["Impossible de récupérer ce message."],
                }
            );
        }

        return res.render("pages/back-end/messages/detail.njk", {
            message: data,
            list_errors: [],
        });
    } catch {
        return res.status(500).render("pages/back-end/messages/detail.njk", {
            message: null,
            list_errors: ["Impossible de récupérer ce message."],
        });
    }
});

router.get(`/${base}`, async (req, res) => {
    const queryParams = new URLSearchParams({
        per_page: 7,
        ...req.query,
    });

    let result = {
        data: [],
        total_pages: 0,
        count: 0,
        page: 1,
        query_params: "",
    };
    let listErrors = [];

    const response = await fetch(
        `${res.locals.base_url}/api/${ressourceNameInApi.messages}?${queryParams.toString()}`
    );

    const data = await response.json();

    if (response.ok) {
        result = data;
    } else {
        listErrors = data.list_errors;
    }

    return res.render("pages/back-end/messages/list.njk", {
        list_messages: result,
        list_errors: listErrors,
    });
});

export default router;
