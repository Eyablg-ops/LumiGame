namespace Lumi.Core.Models;

/// <summary>
/// Réglages choisis par le parent ou l'éducateur.
/// </summary>
public class GameSettings
{
    public bool SoundEnabled { get; set; } = true;
    public bool ReducedMotion { get; set; } = false;
    public bool SlowBreathing { get; set; } = false;
}

/// <summary>
/// Tout ce qui est sauvegardé sur le disque : réglages + étoiles gagnées.
/// </summary>
public class SaveData
{
    public GameSettings Settings { get; set; } = new();

    /// <summary>Nombre d'étoiles par activité (clé = identifiant de l'activité).</summary>
    public Dictionary<string, int> Stars { get; set; } = new();

    public void AddStar(string activityId)
    {
        Stars[activityId] = GetStars(activityId) + 1;
    }

    public int GetStars(string activityId) =>
        Stars.TryGetValue(activityId, out int count) ? count : 0;

    public int GetTotalStars() => Stars.Values.Sum();
}
