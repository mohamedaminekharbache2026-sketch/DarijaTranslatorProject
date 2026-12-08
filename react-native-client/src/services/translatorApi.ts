
const API_URL =
    "http://100.103.126.144:8080/DarijaTranslatorf/api/translator/translate";

export async function translateText(text: string): Promise<string> {
    const response = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json",
            "Authorization": "Basic " + btoa("utilisateur:mot_de_passe"),
        },
        body: JSON.stringify({
            text: text,
        })
    });

    if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
    }

    const data = await response.json();

    return data.translatedText;
}
