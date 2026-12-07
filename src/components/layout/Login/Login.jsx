import React, { useState, useEffect } from "react";
import { loginUser } from "../../../api/login";
import { useNavigate } from "react-router-dom";
import { useUser } from "../../../context/UserContext";
import CustomTooltip from "../../ui/Tooltip";
import LogoWhite from "../../../assets/images/logo-white.svg";
import { colors } from "../../../theme/colors";
import { isOwner } from "../../../constants/routeAccess";
import { alpha } from "@mui/material/styles";
import { Box, Paper, Typography, IconButton, InputAdornment } from "@mui/material";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import LoginForm from "./LoginForm";
import { mapLoginError } from "./loginErrors";

function Login() {
  const navigate = useNavigate();
  const { login } = useUser();
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = "unset"; };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return; // evita dobles envíos
    if (!formData.username.trim() || !formData.password.trim()) {
      setError("Usuario y contraseña son obligatorios.");
      return;
    }
    setIsLoading(true);
    try {
      const { data } = await loginUser(formData);
      login(data);
      if (data.access_blocked) {
        // Negocio vencido: el dueño entra solo para renovar/pagar
        navigate("/mi-plan-actual/");
      } else if (isOwner(data)) {
        navigate("/tiendas/");
      } else {
        navigate("/vender/");
      }
    } catch (err) {
      setError(mapLoginError(err));
      setIsLoading(false);
    }
  };

  const toggleShowPassword = () => setShowPassword((prev) => !prev);

  const isFormEmpty = !formData.username.trim() || !formData.password.trim();

  const passwordAdornment = (
    <InputAdornment position="end">
      <CustomTooltip text={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"} position="top">
        <IconButton size="small" onClick={toggleShowPassword} edge="end"
          aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
        >
          {showPassword ? <VisibilityOffOutlinedIcon fontSize="small" /> : <VisibilityOutlinedIcon fontSize="small" />}
        </IconButton>
      </CustomTooltip>
    </InputAdornment>
  );

  return (
    <Box sx={{
      minHeight: '100vh', height: '100vh', display: 'flex',
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      bgcolor: { xs: colors.sidebar, md: 'background.paper' },
      flexDirection: { xs: 'column', md: 'row' },
      // Textura de marca (brillo + trama) solo en móvil, igual que el panel de marca de escritorio
      backgroundImage: {
        xs: [
          `radial-gradient(520px circle at 85% 8%, ${alpha(colors.secondary, 0.22)}, transparent 60%)`,
          `radial-gradient(${alpha(colors.white, 0.07)} 1px, transparent 1px)`,
        ].join(','),
        md: 'none',
      },
      backgroundSize: { xs: 'auto, 22px 22px', md: 'auto' },
    }}>
      {/* Panel izquierdo — marca (oculto en móvil) */}
      <Box sx={{
        display: { xs: 'none', md: 'flex' },
        flex: 1, position: 'relative',
        alignItems: 'center', justifyContent: 'center',
        flexDirection: 'column',
        overflow: 'hidden',
        background: colors.sidebar,
      }}>
        <Box sx={{ position: 'relative', zIndex: 1, textAlign: 'center', px: 6 }}>
          <Box component="img" src={LogoWhite} alt="SmartVenta" width={312} height="auto" sx={{
            width: '100%', height: 'auto', mb: 4,
            filter: colors.shadow.logo,
          }} />
          <Typography variant="h4" sx={{
            color: 'common.white', fontWeight: 700, mb: 1.5, letterSpacing: '-0.01em',
          }}>
            Punto de venta multi-tienda
          </Typography>
          <Typography variant="body1" sx={{
            color: alpha(colors.white, 0.82), maxWidth: 380, mx: 'auto', lineHeight: 1.6,
          }}>
            Gestiona ventas, inventario y traspasos de todas tus tiendas desde un solo lugar.
          </Typography>
        </Box>
      </Box>

      {/* Panel derecho — formulario */}
      <Box sx={{
        flex: { xs: 1, md: 0.9 },
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        px: { xs: 3, sm: 6 }, py: { xs: 4, md: 4 },
        bgcolor: { xs: 'transparent', md: 'background.default' },
      }}>
        {/* Tarjeta solo en desktop */}
        <Paper elevation={0} sx={{
          display: { xs: 'none', md: 'block' },
          width: '100%', maxWidth: 420,
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider',
          boxShadow: "var(--shadow-md)",
          p: { xs: 3, sm: 4 },
        }}>
          <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
            Bienvenido
          </Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary', mb: 4 }}>
            Ingresa tus credenciales para continuar
          </Typography>

          <LoginForm
            variant="desktop"
            formData={formData}
            error={error}
            showPassword={showPassword}
            passwordAdornment={passwordAdornment}
            isLoading={isLoading}
            isFormEmpty={isFormEmpty}
            onChange={handleChange}
            onSubmit={handleSubmit}
            onRegister={() => navigate("/registrarme")}
          />
        </Paper>

        {/* Formulario solo en móvil — sin tarjeta */}
        <Box sx={{
          display: { xs: 'block', md: 'none' },
          width: '100%',
          maxWidth: 360,
        }}>
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 4 }}>
            <Box component="img" src={LogoWhite} alt="SmartVenta" width={144} height="auto" sx={{ width: '100%', height: 'auto' }} />
          </Box>

          <Typography variant="h5" sx={{ fontWeight: 700, color: 'common.white', mb: 0.5, textAlign: 'center' }}>
            Bienvenido
          </Typography>
          <Typography variant="body2" sx={{ color: alpha(colors.white, 0.8), mb: 3, textAlign: 'center' }}>
            Ingresa tus credenciales para continuar
          </Typography>

          <LoginForm
            variant="mobile"
            formData={formData}
            error={error}
            showPassword={showPassword}
            passwordAdornment={passwordAdornment}
            isLoading={isLoading}
            isFormEmpty={isFormEmpty}
            onChange={handleChange}
            onSubmit={handleSubmit}
            onRegister={() => navigate("/registrarme")}
          />
        </Box>
      </Box>
    </Box>
  );
}

export default Login;
