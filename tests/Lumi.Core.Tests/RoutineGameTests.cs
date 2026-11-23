using Lumi.Core.Logic;
using Lumi.Core.Models;
using Xunit;

namespace Lumi.Core.Tests;

public class RoutineGameTests
{
    // Petite routine de test, toujours la même : les tests restent prévisibles.
    private static Routine CreateRoutine() => new("test", "Routine de test", new List<RoutineStep>
    {
        new("a", "Étape A", "", 1),
        new("b", "Étape B", "", 2),
        new("c", "Étape C", "", 3),
    });

    [Fact]
    public void TryPlace_FirstStep_ReturnsCorrect()
    {
        // Arrange (préparer)
        Routine routine = CreateRoutine();
        var game = new RoutineGame(routine);

        // Act (agir)
        PlaceResult result = game.TryPlace(routine.Steps[0]);

        // Assert (vérifier)
        Assert.Equal(PlaceResult.Correct, result);
        Assert.Single(game.Placed);
    }

    [Fact]
    public void TryPlace_WrongStep_ReturnsNotYet_AndPlacesNothing()
    {
        Routine routine = CreateRoutine();
        var game = new RoutineGame(routine);

        PlaceResult result = game.TryPlace(routine.Steps[2]);

        Assert.Equal(PlaceResult.NotYet, result);
        Assert.Empty(game.Placed);
    }

    [Fact]
    public void TryPlace_AllStepsInOrder_CompletesRoutine()
    {
        Routine routine = CreateRoutine();
        var game = new RoutineGame(routine);

        game.TryPlace(routine.Steps[0]);
        game.TryPlace(routine.Steps[1]);
        PlaceResult last = game.TryPlace(routine.Steps[2]);

        Assert.Equal(PlaceResult.RoutineComplete, last);
        Assert.True(game.IsComplete);
    }

    [Fact]
    public void TryPlace_SameStepTwice_ReturnsAlreadyPlaced()
    {
        Routine routine = CreateRoutine();
        var game = new RoutineGame(routine);

        game.TryPlace(routine.Steps[0]);
        PlaceResult again = game.TryPlace(routine.Steps[0]);

        Assert.Equal(PlaceResult.AlreadyPlaced, again);
    }

    [Fact]
    public void NextExpected_ReturnsTheStepWithTheSmallestRemainingOrder()
    {
        Routine routine = CreateRoutine();
        var game = new RoutineGame(routine);
        game.TryPlace(routine.Steps[0]);

        Assert.Equal("b", game.NextExpected()?.Id);
    }
}
