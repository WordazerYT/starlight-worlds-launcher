use crate::model::Verification;

const API_URL: &str = "https://licenceslchecker.majneckod.cz/api/verify.php";

fn client() -> Result<reqwest::Client, String> {
    reqwest::Client::builder()
        .user_agent("starlight-plugins-launcher/0.1")
        .use_rustls_tls()
        .build()
        .map_err(|e| e.to_string())
}

pub async fn verify(product: &str, key: &str) -> Result<Verification, String> {
    let response = client()?
        .get(API_URL)
        .query(&[("product", product), ("key", key)])
        .send()
        .await
        .map_err(|e| e.without_url().to_string())?;
    let status = response.status();
    response
        .json()
        .await
        .map_err(|_| format!("Neplatná odpověď serveru ({status})."))
}

pub async fn download(product: &str, key: &str) -> Result<Vec<u8>, String> {
    let response = client()?
        .get(API_URL)
        .query(&[("product", product), ("key", key), ("download", "1")])
        .send()
        .await
        .map_err(|e| e.without_url().to_string())?;
    let status = response.status();
    let licensed = response
        .headers()
        .get("X-License-Valid")
        .and_then(|value| value.to_str().ok())
        == Some("true");
    let bytes = response
        .bytes()
        .await
        .map_err(|e| e.without_url().to_string())?;
    if !status.is_success() || !licensed || !bytes.starts_with(b"PK") {
        let message = serde_json::from_slice::<Verification>(&bytes)
            .map(|v| v.message)
            .unwrap_or_else(|_| format!("server neposlal platný .jar ({status})"));
        return Err(format!("Stažení selhalo: {message}"));
    }
    Ok(bytes.to_vec())
}
