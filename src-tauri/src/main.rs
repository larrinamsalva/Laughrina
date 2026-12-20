#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn matching_indices(query: &str, entries: &[String]) -> Vec<usize> {
    let words: Vec<String> = query.split_whitespace().map(str::to_lowercase).collect();
    entries.iter().enumerate().filter_map(|(index, entry)| {
        let normalized = entry.to_lowercase();
        words.iter().all(|word| normalized.contains(word.as_str())).then_some(index)
    }).collect()
}

#[tauri::command]
fn search_jokes(query: String, entries: Vec<String>) -> Result<Vec<usize>, String> {
    if query.chars().count() > 200 || entries.len() > 1000
        || entries.iter().any(|entry| entry.len() > 4096) {
        return Err("Joke search input exceeds the local limits".to_owned());
    }
    Ok(matching_indices(&query, &entries))
}

mod comedy_fx;
#[tauri::command]
fn render_comedy_fx(effect: String) -> Result<Vec<i16>, String> {
    comedy_fx::render(&effect).ok_or_else(|| "Unknown comedy sound".to_owned())
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![search_jokes, render_comedy_fx])
        .run(tauri::generate_context!())
        .expect("Could not start Laughrina's GiggleVerse");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn finds_keywords_without_case_or_order_dependency() {
        let entries = vec![
            "Animal Chaos | Dog watches a cat | Prairie dogging!".to_owned(),
            "Porch Talk | Thanksgiving turkey | O-Jenny!".to_owned(),
        ];
        assert_eq!(matching_indices("DOG cat", &entries), vec![0]);
        assert_eq!(matching_indices("jenny turkey", &entries), vec![1]);
        assert_eq!(matching_indices("  ", &entries), vec![0, 1]);
        assert!(matching_indices("unicorn", &entries).is_empty());
    }

    #[test]
    fn rejects_oversized_queries_and_entries() {
        assert!(search_jokes("x".repeat(201), vec![]).is_err());
        assert!(search_jokes(String::new(), vec!["x".repeat(4097)]).is_err());
        assert!(search_jokes(String::new(), vec![String::new(); 1001]).is_err());
    }
}
