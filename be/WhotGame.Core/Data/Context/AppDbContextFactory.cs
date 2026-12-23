using Microsoft.EntityFrameworkCore.Design;
using Microsoft.EntityFrameworkCore;
using Npgsql.EntityFrameworkCore.PostgreSQL;

namespace WhotGame.Core.Data.Context
{
    public class AppDbContextFactory : IDesignTimeDbContextFactory<AppDbContext>
    {
        public AppDbContext CreateDbContext(string[] args)
        {
            var builder = new DbContextOptionsBuilder<AppDbContext>();
            builder.EnableSensitiveDataLogging(true);
            var connectionString = "Host=localhost;Port=5432;Database=WhotGame;Username=postgres;Password=password;";
            builder.UseNpgsql(connectionString, b => b.MigrationsAssembly(this.GetType().Assembly.FullName));
            var dbContext = (AppDbContext)Activator.CreateInstance(typeof(AppDbContext), builder.Options);
            return dbContext;
        }
    }
}
