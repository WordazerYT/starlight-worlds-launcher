use std::path::Path;

use crate::catalog;
use crate::model::{License, Product};

fn client() -> Result<reqwest::Client, String> {
    reqwest::Client::builder()
        .user_agent("starlight-worlds-launcher/0.1")
        .use_rustls_tls()
        .build()
        .map_err(|e| e.to_string())
}

fn endpoint(base: &str, path: &str) -> String {
    format!(
        "{}/{}",
        base.trim().trim_end_matches('/'),
        path.trim_start_matches('/')
    )
}

pub async fn verify_key(base: &str, key: &str) -> Result<License, String> {
    if key.is_empty() {
        return Err("Zadej licenční klíč.".into());
    }
    let url = format!("{}?key={}", endpoint(base, "key"), urlencoding(key));
    let response = client()?
        .get(url)
        .header("Accept", "application/json")
        .send()
        .await
        .map_err(|e| e.to_string())?;
    if !response.status().is_success() {
        return Err(format!("Ověření selhalo ({}).", response.status()));
    }
    let mut license: License = response.json().await.map_err(|e| e.to_string())?;
    if license.message.is_empty() {
        license.message = if license.valid {
            "Licence je platná.".to_string()
        } else {
            "Licence není platná.".to_string()
        };
    }
    Ok(license)
}

pub async fn fetch_products(base: &str) -> Result<Vec<Product>, String> {
    let response = client()?
        .get(endpoint(base, "product"))
        .header("Accept", "application/json")
        .send()
        .await
        .map_err(|e| e.to_string())?;
    if !response.status().is_success() {
        return Err(format!("Katalog selhal ({}).", response.status()));
    }
    let body: serde_json::Value = response.json().await.map_err(|e| e.to_string())?;
    let list = body
        .as_array()
        .cloned()
        .or_else(|| body.get("products").and_then(|value| value.as_array()).cloned())
        .ok_or_else(|| "Server nevrátil seznam produktů.".to_string())?;
    let mut out = Vec::new();
    for item in list {
        let Some(slug) = item.get("slug").and_then(|value| value.as_str()) else {
            continue;
        };
        let Ok(entry) = catalog::require(slug) else {
            continue;
        };
        out.push(Product {
            slug: slug.to_string(),
            name: item
                .get("name")
                .and_then(|value| value.as_str())
                .unwrap_or(entry.name)
                .to_string(),
            version: item
                .get("version")
                .and_then(|value| value.as_str())
                .unwrap_or(entry.version)
                .to_string(),
            description: item
                .get("description")
                .and_then(|value| value.as_str())
                .unwrap_or(entry.description)
                .to_string(),
        });
    }
    if out.is_empty() {
        return Err("Server nevrátil seznam produktů.".into());
    }
    Ok(out)
}

pub async fn download_jar(
    base: &str,
    slug: &str,
    owner: Option<&str>,
    dest: &Path,
) -> Result<(), String> {
    let url = format!(
        "{}?slug={}",
        endpoint(base, "download"),
        urlencoding(slug)
    );
    let mut request = client()?
        .get(url)
        .header("X-License-Valid", "true");
    if let Some(owner) = owner {
        if let Ok(value) = reqwest::header::HeaderValue::from_str(owner) {
            request = request.header("X-License-Owner", value);
        }
    }
    let response = request.send().await.map_err(|e| e.to_string())?;
    if !response.status().is_success() {
        return Err(format!("Stažení selhalo ({}).", response.status()));
    }
    let bytes = response.bytes().await.map_err(|e| e.to_string())?;
    if let Some(parent) = dest.parent() {
        tokio::fs::create_dir_all(parent)
            .await
            .map_err(|e| e.to_string())?;
    }
    tokio::fs::write(dest, &bytes)
        .await
        .map_err(|e| e.to_string())?;
    Ok(())
}

fn urlencoding(value: &str) -> String {
    let mut out = String::new();
    for byte in value.bytes() {
        if byte.is_ascii_alphanumeric() || matches!(byte, b'-' | b'_' | b'.' | b'~') {
            out.push(byte as char);
        } else {
            out.push_str(&format!("%{byte:02X}"));
        }
    }
    out
}
