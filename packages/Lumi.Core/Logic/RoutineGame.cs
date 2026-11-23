using Lumi.Core.Models;

namespace Lumi.Core.Logic;

/// <summary>Résultat d'une tentative de placement d'une carte.</summary>
public enum PlaceResult
{
    Correct,          // bonne étape, la routine continue
    NotYet,           // ce n'est pas encore le moment de cette étape
    AlreadyPlaced,    // cette carte est déjà posée
    RoutineComplete   // bonne étape ET c'était la dernière
}

/// <summary>
/// Règles du mini-jeu « Ma routine » : l'enfant pose les étapes dans l'ordre.
/// Cette classe ne dessine rien : elle ne contient que la logique (testable).
/// </summary>
public class RoutineGame
{
    private readonly Routine _routine;
    private readonly List<RoutineStep> _placed = new();

    public RoutineGame(Routine routine)
    {
        _routine = routine;
    }

    /// <summary>Les étapes déjà posées, dans l'ordre.</summary>
    public IReadOnlyList<RoutineStep> Placed => _placed;

    public bool IsComplete => _placed.Count == _routine.Steps.Count;

    public PlaceResult TryPlace(RoutineStep step)
    {
        if (_placed.Contains(step))
        {
            return PlaceResult.AlreadyPlaced;
        }

        int expectedOrder = _placed.Count + 1;
        if (step.Order != expectedOrder)
        {
            return PlaceResult.NotYet;
        }

        _placed.Add(step);
        return IsComplete ? PlaceResult.RoutineComplete : PlaceResult.Correct;
    }

    /// <summary>L'étape attendue maintenant (utile pour un indice), ou null si fini.</summary>
    public RoutineStep? NextExpected() =>
        _routine.Steps
            .Where(s => !_placed.Contains(s))
            .OrderBy(s => s.Order)
            .FirstOrDefault();
}
