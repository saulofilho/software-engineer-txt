"""Unit of Work sobre SQLite: ou todas as gravações valem, ou nenhuma."""
import sqlite3


class UnitOfWork:
    def __init__(self, conn):
        self._conn = conn
        self._operations = []

    def register(self, sql, params=()):
        self._operations.append((sql, params))

    def commit(self):
        # O `with` da conexão faz COMMIT no fim ou ROLLBACK se houver exceção.
        with self._conn:
            for sql, params in self._operations:
                self._conn.execute(sql, params)
        self._operations.clear()


class UserRegistrationService:
    def __init__(self, conn):
        self._conn = conn

    def call(self, email, bio):
        uow = UnitOfWork(self._conn)
        uow.register("INSERT INTO users(email) VALUES (?)", (email,))
        uow.register("INSERT INTO profiles(email, bio) VALUES (?, ?)", (email, bio))
        uow.commit()


if __name__ == "__main__":
    conn = sqlite3.connect(":memory:")
    conn.execute("CREATE TABLE users(email TEXT PRIMARY KEY)")
    conn.execute("CREATE TABLE profiles(email TEXT, bio TEXT NOT NULL)")
    service = UserRegistrationService(conn)

    service.call("ana@example.com", "dev")
    try:
        service.call("bia@example.com", None)  # bio é obrigatória: a segunda gravação falha
    except sqlite3.IntegrityError as error:
        print("desfeito:", error)

    print(conn.execute("SELECT email FROM users").fetchall())  # [('ana@example.com',)]
