using System.Collections.Concurrent;
using Lumi.Core.Data;
using Lumi.Core.Logic;
using Lumi.Core.Models;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(options =>
    options.AddPolicy("lumi", policy => policy
        .WithOrigins("http://localhost:5173", "http://127.0.0.1:5173")
        .AllowAnyHeader()
        .AllowAnyMethod()));

var app = builder.Build();
app.UseCors("lumi");

var routines = new Dictionary<string, Routine>
{
    [Catalog.MorningRoutine.Id] = Catalog.MorningRoutine,
    [Catalog.EveningRoutine.Id] = Catalog.EveningRoutine,
};

var sessions = new ConcurrentDictionary<string, (string RoutineId, RoutineGame Game)>();

app.MapGet("/health", () => new { status = "ok", service = "rules", version = "2.0.0" });

app.MapGet("/routines", () => routines.Values.Select(r => new
{
    id = r.Id,
    title = r.Title,
    steps = r.Steps.Select(s => new
    {
        id = s.Id,
        label = s.Label,
        image = s.ImageFile,
        order = s.Order,
    }),
}));

app.MapGet("/emotions/questions", () => Catalog.EmotionQuestions.Select(q => new
{
    situation = q.Situation,
    answer = q.Answer.ToLabel(),
    choices = q.Choices.Select(c => c.ToLabel()),
}));

app.MapGet("/breathing/phase", (float elapsed, float inhale = 4f, float hold = 2f, float exhale = 4f) =>
{
    var cycle = new BreathingCycle(
        Math.Max(0.1f, inhale),
        Math.Max(0f, hold),
        Math.Max(0.1f, exhale));
    cycle.Update(Math.Max(0f, elapsed));
    return new
    {
        phase = cycle.Phase.ToString().ToLowerInvariant(),
        progress = cycle.Progress,
        completedCycles = cycle.CompletedCycles,
    };
});

app.MapPost("/routines/{id}/place", (string id, PlaceRequest request) =>
{
    if (!routines.TryGetValue(id, out var routine))
    {
        return Results.NotFound(new { error = "Routine inconnue." });
    }

    var game = sessions.AddOrUpdate(
        request.SessionId,
        _ => (id, new RoutineGame(routine)),
        (_, existing) => existing.RoutineId == id ? existing : (id, new RoutineGame(routine)))
        .Game;

    var step = routine.Steps.FirstOrDefault(s => s.Id == request.StepId);
    if (step is null)
    {
        return Results.BadRequest(new { error = "Étape inconnue." });
    }

    var result = game.TryPlace(step);
    var message = result switch
    {
        PlaceResult.Correct => "Bravo ! Une étape de plus.",
        PlaceResult.NotYet => "Pas encore, regarde l'indice de Lumi.",
        PlaceResult.AlreadyPlaced => "Cette étape est déjà faite.",
        PlaceResult.RoutineComplete => "Routine terminée !",
        _ => "Continue comme ça !",
    };

    return Results.Ok(new
    {
        result = result.ToString(),
        message,
        placed = game.Placed.Select(s => s.Id),
        nextExpected = game.NextExpected()?.Id,
        isComplete = game.IsComplete,
    });
});

app.MapPost("/routines/{id}/reset", (string id, ResetRequest request) =>
{
    if (!routines.TryGetValue(id, out var routine))
    {
        return Results.NotFound(new { error = "Routine inconnue." });
    }

    sessions[request.SessionId] = (id, new RoutineGame(routine));
    return Results.Ok(new { message = "Nouvelle partie prête." });
});

app.Run();

public record PlaceRequest(string SessionId, string StepId);
public record ResetRequest(string SessionId);
