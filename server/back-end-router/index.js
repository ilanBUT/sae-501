
import express from "express";

import routeName from "#server/utils/name-route.middleware.js";
import parseManifest from "#server/utils/parse-manifest.js";

import saeRouter from "./sae.js";
import articleRouter from "./article.js";
import authorsRouter from "./author.js";
import messageRouter from "./message.js";

const router = express.Router();

router.use(async (_req, res, next) => {
    const originalRender = res.render;

    res.render = async function (view, local, callback) {
        const manifest = {
            manifest: await parseManifest("backend.manifest.json"),
        };

        const args = [view, { ...local, ...manifest }, callback];
        originalRender.apply(this, args);
    };

    next();
});

router.use(saeRouter);
router.use(articleRouter);
router.use(authorsRouter);
router.use(messageRouter);

router.get("/", routeName("admin"), async (req, res) => {
    const NB_ITEMS_PER_PAGE = 5;

    const queryParamsSAEs = new URLSearchParams({ per_page: NB_ITEMS_PER_PAGE });

    let listSaes = [];
    const saesResponse = await fetch(`${res.locals.base_url}/api/saes?${queryParamsSAEs.toString()}`);
    const saesData = await saesResponse.json();

    const queryParamsArticles = new URLSearchParams({ per_page: NB_ITEMS_PER_PAGE });

    let listArticles = [];
    const articlesResponse = await fetch(`${res.locals.base_url}/api/articles?${queryParamsArticles.toString()}`);
    const articlesData = await articlesResponse.json();

    const queryParamsMessages = new URLSearchParams({ per_page: NB_ITEMS_PER_PAGE });

    let listMessages = { data: [], count: 0 };
    const messagesResponse = await fetch(`${res.locals.base_url}/api/messages?${queryParamsMessages.toString()}`);
    const messagesData = await messagesResponse.json();

    if (saesResponse.ok && articlesResponse.ok) {
        listSaes = saesData;
        listArticles = articlesData;
    }

    if (messagesResponse.ok) {
        listMessages = messagesData;
    }

    res.render("pages/back-end/index.njk", {
        list_saes: listSaes,
        list_articles: listArticles,
        list_messages: listMessages,
    });
});

export default router;
