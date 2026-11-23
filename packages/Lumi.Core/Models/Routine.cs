namespace Lumi.Core.Models;

/// <summary>
/// Une routine complète : un titre et une liste d'étapes.
/// </summary>
public record Routine(string Id, string Title, IReadOnlyList<RoutineStep> Steps);
