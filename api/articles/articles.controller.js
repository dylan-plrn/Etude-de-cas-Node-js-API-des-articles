const articlesService = require("./articles.service");
const UnauthorizedError = require("../../errors/unauthorized");

class ArticlesController {
    async create(req, res, next) {
        try {
            const data = {
                user: req.user._id,
                ...req.body
            }
            const article = await articlesService.create(data);
            req.io.emit("article:create", article);
            res.status(201).json(article);
        } catch (err) {
            next(err);
        }
    }
    async update(req, res, next) {
        try {
            if (req.user.role !== "admin") {
                throw new UnauthorizedError();
            }
            const id = req.params.id;
            const data = req.body;
            const articleModified = await articlesService.update(id, data);
            res.json(articleModified);
        } catch (err) {
            next(err);
        }
    }
    async delete(req, res, next) {
        try {
            if (req.user.role !== "admin") {
                throw new UnauthorizedError();
            }
            const id = req.params.id;
            await articlesService.delete(id);
            req.io.emit("article:delete", { id });
            res.status(204).send();
        } catch (err) {
            next(err);
        }
    }
}

module.exports = new ArticlesController();
