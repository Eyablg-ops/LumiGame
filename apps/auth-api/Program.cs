using System.Text.RegularExpressions;
using Lumi.Auth.Api;
using Microsoft.EntityFrameworkCore;
using Pomelo.EntityFrameworkCore.MySql.Infrastructure;

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration["LUMI_DB_CONNECTION"]
    ?? "Server=localhost;Database=lumi_quest;User ID=root;Password=;CharSet=utf8mb4;";

var serverVersion = string.Equals(builder.Configuration["LUMI_DB_VERSION"], "mariadb", StringComparison.OrdinalIgnoreCase)
    ? ServerVersion.Create(new Version(10, 11, 0), ServerType.MariaDb)
    : ServerVersion.Create(new Version(8, 0, 36), ServerType.MySql);

builder.Services.AddDbContext<AuthDbContext>(options =>
    options.UseMySql(connectionString, serverVersion));

builder.Services.AddCors(options =>
    options.AddPolicy("lumi", policy => policy
        .WithOrigins("http://localhost:5173", "http://127.0.0.1:5173")
        .AllowAnyHeader()
        .AllowAnyMethod()
        .AllowCredentials()));

builder.Services.AddDistributedMemoryCache();
builder.Services.AddSession(options =>
{
    options.IdleTimeout = TimeSpan.FromHours(2);
    options.Cookie.Name = "lumi_parent";
    options.Cookie.HttpOnly = true;
    options.Cookie.SameSite = SameSiteMode.Lax;
    options.Cookie.SecurePolicy = CookieSecurePolicy.SameAsRequest;
    options.Cookie.IsEssential = true;
});

var app = builder.Build();

app.UseCors("lumi");
app.UseSession();

using (var scope = app.Services.CreateScope())
{
    try
    {
        scope.ServiceProvider.GetRequiredService<AuthDbContext>().Database.EnsureCreated();
    }
    catch (Exception error)
    {
        app.Logger.LogWarning(error, "Base Lumi indisponible au démarrage.");
    }
}

app.MapGet("/health", () => Results.Ok(new { status = "ok", service = "auth", version = "1.0.0" }));

app.MapGet("/api/auth/status", async (HttpContext context, AuthDbContext db) =>
{
    var username = context.Session.GetString("parentUsername");
    var authenticated = context.Session.GetInt32("parentId") is > 0 && username is not null;
    var hasAccount = await db.ParentUsers.AnyAsync();
    return Results.Ok(new { authenticated, username, hasAccount });
});

app.MapPost("/api/auth/register", async (RegisterRequest request, HttpContext context, AuthDbContext db) =>
{
    var username = NormalizeUsername(request.Username);
    if (!Regex.IsMatch(username, "^[a-z0-9_-]{3,40}$"))
    {
        return Error("Nom d’utilisateur : 3 à 40 caractères, lettres, chiffres, tiret ou tiret bas.", 422);
    }
    if (request.Password.Length < 8)
    {
        return Error("Mot de passe : au moins 8 caractères.", 422);
    }
    if (await db.ParentUsers.AnyAsync())
    {
        return Error("Un compte parent existe déjà.", 409);
    }

    var user = new ParentUser
    {
        Username = username,
        PasswordHash = ParentPasswordHasher.Hash(request.Password),
        CreatedAt = DateTime.UtcNow,
    };
    db.ParentUsers.Add(user);
    try
    {
        await db.SaveChangesAsync();
    }
    catch (DbUpdateException)
    {
        return Error("Ce nom d’utilisateur est déjà pris.", 409);
    }

    SignIn(context, user.Id, username);
    return Results.Json(new { authenticated = true, username, hasAccount = true }, statusCode: 201);
});

app.MapPost("/api/auth/login", async (LoginRequest request, HttpContext context, AuthDbContext db) =>
{
    var lockUntil = context.Session.GetInt32("lockUntil");
    if (lockUntil is > 0 && DateTimeOffset.UtcNow.ToUnixTimeSeconds() < lockUntil.Value)
    {
        return Error("Trop de tentatives. Réessayez dans une minute.", 429);
    }

    var username = NormalizeUsername(request.Username);
    var user = await db.ParentUsers.SingleOrDefaultAsync(item => item.Username == username);
    if (user is null || !ParentPasswordHasher.Verify(request.Password, user.PasswordHash))
    {
        var attempts = (context.Session.GetInt32("attempts") ?? 0) + 1;
        if (attempts >= 5)
        {
            context.Session.SetInt32("lockUntil", (int) DateTimeOffset.UtcNow.AddMinutes(1).ToUnixTimeSeconds());
            context.Session.Remove("attempts");
            return Error("Trop de tentatives. Réessayez dans une minute.", 429);
        }
        context.Session.SetInt32("attempts", attempts);
        return Error("Nom d’utilisateur ou mot de passe incorrect.", 401);
    }

    context.Session.Remove("attempts");
    context.Session.Remove("lockUntil");
    SignIn(context, user.Id, user.Username);
    return Results.Ok(new { authenticated = true, username = user.Username, hasAccount = true });
});

app.MapPost("/api/auth/logout", async (HttpContext context, AuthDbContext db) =>
{
    context.Session.Clear();
    var hasAccount = await db.ParentUsers.AnyAsync();
    return Results.Ok(new { authenticated = false, username = (string?)null, hasAccount });
});

app.Run();

static string NormalizeUsername(string value)
{
    return value.Trim().ToLowerInvariant();
}

static IResult Error(string message, int status)
{
    return Results.Json(new { error = message }, statusCode: status);
}

static void SignIn(HttpContext context, int userId, string username)
{
    context.Session.SetInt32("parentId", userId);
    context.Session.SetString("parentUsername", username);
}

public record RegisterRequest(string Username, string Password);
public record LoginRequest(string Username, string Password);
