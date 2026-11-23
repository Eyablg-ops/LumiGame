using System.Text.Json;
using Lumi.Core.Models;

namespace Lumi.Core.Services;

/// <summary>
/// Lit et écrit la sauvegarde au format JSON.
/// Le chemin du fichier est passé au constructeur : on peut donc le tester
/// avec un fichier temporaire.
/// </summary>
public class SaveService
{
    private static readonly JsonSerializerOptions Options = new() { WriteIndented = true };
    private readonly string _filePath;

    public SaveService(string filePath)
    {
        _filePath = filePath;
    }

    /// <summary>Emplacement standard sur Mac : ~/Library/Application Support/Lumi/save.json</summary>
    public static string DefaultPath() => Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "Lumi",
        "save.json");

    public SaveData Load()
    {
        try
        {
            if (!File.Exists(_filePath))
            {
                return new SaveData();
            }
            string json = File.ReadAllText(_filePath);
            return JsonSerializer.Deserialize<SaveData>(json, Options) ?? new SaveData();
        }
        catch (Exception ex) when (ex is JsonException or IOException)
        {
            // Fichier abîmé ou illisible : on repart d'une sauvegarde vide
            // plutôt que de faire planter le jeu.
            return new SaveData();
        }
    }

    public void Save(SaveData data)
    {
        string? folder = Path.GetDirectoryName(_filePath);
        if (!string.IsNullOrEmpty(folder))
        {
            Directory.CreateDirectory(folder);
        }
        File.WriteAllText(_filePath, JsonSerializer.Serialize(data, Options));
    }
}
