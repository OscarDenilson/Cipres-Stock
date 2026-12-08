import java.sql.*;

public class TestDB {
    public static void main(String[] args) {
        String url = "jdbc:mysql://sql3.freesqldatabase.com:3306/sql3823748?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true";
        String user = "sql3823748";
        String pass = "7ntjSAfuDk";
        try (Connection conn = DriverManager.getConnection(url, user, pass)) {
            Statement stmt = conn.createStatement();
            ResultSet rs = stmt.executeQuery("SELECT * FROM tickets LIMIT 1");
            ResultSetMetaData rsmd = rs.getMetaData();
            int columnsNumber = rsmd.getColumnCount();
            for (int i = 1; i <= columnsNumber; i++) {
                System.out.println(rsmd.getColumnName(i) + " : " + rsmd.getColumnTypeName(i));
            }
            System.out.println("Query successful.");
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
