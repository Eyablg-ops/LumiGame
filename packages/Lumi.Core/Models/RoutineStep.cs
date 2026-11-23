namespace Lumi.Core.Models;

/// <summary>
/// Une étape d'une routine, par exemple « Brosser mes dents ».
/// </summary>
/// <param name="Id">Identifiant unique, sans espace (ex. "dents").</param>
/// <param name="Label">Texte court affiché à l'enfant.</param>
/// <param name="ImageFile">Nom du pictogramme dans assets/images (peut être vide).</param>
/// <param name="Order">Position correcte de l'étape dans la routine (1, 2, 3...).</param>
public record RoutineStep(string Id, string Label, string ImageFile, int Order);
