
import express from "express";
import { ZodError } from "zod";

import Message, { MessageZodSchema } from "#models/message.js";
import routeName from "#server/utils/name-route.middleware.js";
import { mapZodErrors } from "#database/error-messages.js";

const router = express.Router();
const base = "messages";

router.get(`/${base}`, routeName("message_api"), async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    let perPage = Number(req.query.per_page) || 5;
    perPage = Math.min(Math.max(perPage, 1), 20);

    try {
        const [listRessources, count] = await Promise.all([
            Message.find()
                .sort({ _id: -1 })
                .skip((page - 1) * perPage)
                .limit(perPage),
            Message.countDocuments(),
        ]);

        const queryParam = { ...req.query };
        delete queryParam.page;

        return res.status(200).json({
            data: listRessources,
            total_pages: Math.ceil(count / perPage),
            count,
            page,
            query_params: new URLSearchParams(queryParam).toString(),
        });
    } catch {
        return res.status(500).json({
            list_errors: ["Impossible de récupérer les messages."],
        });
    }
});

router.get(`/${base}/:id([a-f0-9]{24})`, routeName("message_api"), async (req, res) => {
    try {
        const ressource = await Message.findById(req.params.id);

        if (!ressource) {
            return res.status(404).json({
                list_errors: ["Message introuvable."],
            });
        }

        return res.status(200).json(ressource);
    } catch {
        return res.status(500).json({
            list_errors: ["Impossible de récupérer ce message."],
        });
    }
});

router.post(`/${base}`, routeName("message_api"), async (req, res) => {
    let listErrors = [];

    try {
        const payloadValidated = MessageZodSchema.parse(req.body);
        const ressource = new Message(payloadValidated);
        await ressource.save();

        return res.status(201).json(ressource);
    } catch (error) {
        if (error instanceof ZodError) {
            listErrors.push(...mapZodErrors(error.issues));
        }

        return res.status(400).json({
            list_errors: [
                ...(
                    listErrors || [{ message: "Quelque chose s'est mal passé" }]
                ).map((val) => val.message),
            ],
            ressource: req.body,
            error_fields: listErrors.map((val) => val.field),
        });
    }
});

export default router;
