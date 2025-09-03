const request = require("supertest");
const { app } = require("../server");
const jwt = require("jsonwebtoken");
const config = require("../config");
const mockingoose = require("mockingoose");
const Article = require("../api/articles/articles.model");
const User = require("../api/users/users.model");

describe("tester API articles", () => {

    let token;
    const USER_ID = "fake-user-id";

    const MOCK_USER_DATA = {
        _id: USER_ID,
        name: "Dylan",
        email: "exemple@gmail.com",
        role: "admin"
    }

    const MOCK_NEW_ARTICLE = {
        title: "Titre article",
        content: "Contenu de l'article",
        state: "draft"
    }

    const MOCK_MODIFIED_ARTICLE = {
        title: "Titre article modifié",
        content: "Contenu de l'article",
        state: "draft"
    }

    const MOCK_DELETED_ARTICLE = {
        acknowledged: true,
        deletedCount: 1
    }

    beforeEach(() => {
        token = jwt.sign({ userId: USER_ID }, config.secretJwtToken);
        mockingoose(User).toReturn(MOCK_USER_DATA, "findOne");
        mockingoose(Article).toReturn(MOCK_NEW_ARTICLE, "save");
        mockingoose(Article).toReturn(MOCK_MODIFIED_ARTICLE, "findOneAndUpdate");
        mockingoose(Article).toReturn(MOCK_DELETED_ARTICLE, "deleteOne");
    });

    test("[Articles] Create Article", async () => {
        const res = await request(app)
            .post("/api/articles")
            .send(MOCK_NEW_ARTICLE)
            .set("x-access-token", token);
        expect(res.status).toBe(201);
        expect(res.body.title).toBe(MOCK_NEW_ARTICLE.title);
    });

    test("[Articles] Update Article", async () => {
        const res = await request(app)
            .put("/api/articles/123")
            .send(MOCK_MODIFIED_ARTICLE)
            .set("x-access-token", token);
        expect(res.status).toBe(200);
        expect(res.body.name).toBe(MOCK_MODIFIED_ARTICLE.name);
        expect(res.body.content).toBe(MOCK_NEW_ARTICLE.content);
    });

    test("[Articles] Delete Article", async () => {
        const res = await request(app)
            .delete("/api/articles/123")
            .set("x-access-token", token);
        expect(res.status).toBe(204);
    });
});