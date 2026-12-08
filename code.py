import ipaddress
import os
import socketpool
import usb_hid
import wifi

from adafruit_hid.keyboard import Keyboard
from adafruit_hid.keycode import Keycode
from adafruit_httpserver import Server, Request, Response, FileResponse, POST

#  Set static IP address from settings.toml
wifi.radio.set_ipv4_address(
    ipv4=ipaddress.IPv4Address(os.getenv("IPV4")),
    netmask=ipaddress.IPv4Address(os.getenv("NETMASK")),
    gateway=ipaddress.IPv4Address(os.getenv("GATEWAY")),
)

#  Connect to your SSID
wifi.radio.connect(os.getenv("WIFI_SSID"), os.getenv("WIFI_PASSWORD"))

pool = socketpool.SocketPool(wifi.radio)
server = Server(pool, "/static", debug=False)

# Allow cross-origin requests.
server.headers = {
    "X-Server": "Adafruit CircuitPython HTTP Server",
    "Access-Control-Allow-Origin": "*",
}

# Set up a keyboard device
kbd = Keyboard(usb_hid.devices)

# YouTube shortcuts. Names must match the data-post values in public/index.html.
# Values are tuples because they are unpacked into kbd.send(), hence (Keycode.T,).
KEYS = {
    # Browser Back, so it also works outside playlists
    "previous": (Keycode.ALT, Keycode.LEFT_ARROW),
    "next": (Keycode.SHIFT, Keycode.N),
    "theater": (Keycode.T,),
    "volumedown": (Keycode.DOWN_ARROW,),
    "volumeup": (Keycode.UP_ARROW,),
    "mute": (Keycode.M,),
    "subtitles": (Keycode.C,),
    "play": (Keycode.K,),
    "fullscreen": (Keycode.F,),
    "rewind": (Keycode.LEFT_ARROW,),
    "forward": (Keycode.RIGHT_ARROW,),
    "miniplayer": (Keycode.I,),
}


# Client page. Its assets are served automatically from the /static root.
@server.route("/")
def static(request: Request):
    return FileResponse(request, "/", "/static")


@server.route("/", POST)
def button_press(request: Request):
    key = request.body.decode("utf8").strip()
    # Allowlist: a client can only trigger the shortcuts above
    if key in KEYS:
        kbd.send(*KEYS[key])
    return Response(request)


server.serve_forever(str(wifi.radio.ipv4_address))
