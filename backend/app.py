from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv
from routes.classify import classify_bp
from routes.assistant import assistant_bp
from routes.bins import bins_bp
from routes.marketplace import marketplace_bp


def create_app():
    load_dotenv()
    app = Flask(__name__)
    CORS(app)

    app.register_blueprint(classify_bp)
    app.register_blueprint(assistant_bp)
    app.register_blueprint(bins_bp)
    app.register_blueprint(marketplace_bp)

    @app.get("/health")
    def health():
        return {"status": "ok"}

    return app


app = create_app()


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
