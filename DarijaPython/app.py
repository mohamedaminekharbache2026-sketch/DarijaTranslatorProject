
import os
import requests

from flask import Flask, render_template, request

app = Flask(__name__)

# Configuration du backend Java WildFly
API_URL = os.getenv(
    "API_URL",
    "http://localhost:8080/DarijaTranslatorf/api/translator/translate"
)

USERNAME = os.getenv("API_USERNAME", "user")
PASSWORD = os.getenv("API_PASSWORD", "user123")


@app.route("/", methods=["GET", "POST"])
def home():

    translation = ""
    error = ""
    source_text = ""

    if request.method == "POST":

        source_text = request.form.get("text", "").strip()

        if not source_text:
            error = "Veuillez saisir un texte."

        else:
            try:
                response = requests.post(
                    API_URL,
                    json={"text": source_text},
                    auth=(USERNAME, PASSWORD),
                    timeout=60
                )

                if not response.ok:
                    error = (
                        f"Erreur HTTP {response.status_code} : "
                        f"{response.text[:500]}"
                    )

                else:
                    data = response.json()

                    translation = (
                        data.get("translation")
                        or data.get("translatedText")
                        or data.get("result")
                        or ""
                    )

                    if not translation:
                        error = "Traduction introuvable dans la réponse API."

            except requests.exceptions.Timeout:
                error = "Le serveur met trop de temps à répondre."

            except requests.exceptions.ConnectionError:
                error = "Impossible de contacter le serveur WildFly."

            except requests.exceptions.RequestException as e:
                error = f"Erreur de communication : {e}"

            except ValueError:
                error = "La réponse du serveur n'est pas un JSON valide."

    return render_template(
        "index.html",
        translation=translation,
        error=error,
        source_text=source_text
    )


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )
