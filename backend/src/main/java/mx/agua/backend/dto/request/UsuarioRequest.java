package mx.agua.backend.dto.request;
import java.util.Set;
public class UsuarioRequest {
 private String nombre; private String username; private String password; private Set<String> roles; private Boolean activo;
 public String getNombre(){return nombre;} public void setNombre(String v){nombre=v;}
 public String getUsername(){return username;} public void setUsername(String v){username=v;}
 public String getPassword(){return password;} public void setPassword(String v){password=v;}
 public Set<String> getRoles(){return roles;} public void setRoles(Set<String> v){roles=v;}
 public Boolean getActivo(){return activo;} public void setActivo(Boolean v){activo=v;}
}
