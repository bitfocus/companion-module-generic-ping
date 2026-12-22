# Generic Ping

Ping hosts on your network, and show whether they are alive on your buttons.

A single connection of this module can ping as many hosts as you need. There is no need to add a connection for each host. Use the feedbacks to watch hosts continuously, and the actions to check a host on demand.

## Feedbacks

### Ping a Host on an Interval (Simple)

Repeatedly pings a host, and is active while the host is alive. Use the feedback's **Invert** option to style the button when the host is _not_ alive instead.

- **Host**: the hostname or IP address to ping. Accepts variables
- **Interval**: how long to wait after each ping before sending the next, in seconds
- **Timeout**: how long to wait for a reply, in seconds

The feedback shows as not alive until the first ping completes.

### Ping a Host on an Interval (Detailed)

Pings a host in the same way, but provides the full result as a value:

```
{ alive, min, max, avg, packetLoss, lastPing }
```

- `alive`: `true` or `false`
- `min`, `max`, `avg`: the round trip time in milliseconds, or `null` when there was no reply
- `packetLoss`: as a percentage
- `lastPing`: when the result was received, as an ISO timestamp (eg `2026-12-22T18:06:37.068Z`)

The value is `null` until the first ping completes.

To use it, add it to a button as a **Feedback** local variable, for example named `ping`, and then use it in expressions:

- Round trip time: `$(local:ping).avg`
- Show the state as text: `$(local:ping).alive ? 'Up' : 'Down'`
- Time of the last reply: `dateFormat($(local:ping).lastPing, 'HH:mm:ss')`

You can also use it directly in a feedback's style overrides with `$(this:value)`.

Feedbacks using the same host, interval and timeout share a single ping, so it is fine to put the same host on many buttons.

## Actions

### Ping a Host (Simple)

Pings a host once. Its result is `true` if the host replied, or `false` if it did not, or if the ping could not be run. Use **Store Action Result** to save the result to a variable.

### Ping a Host (Legacy)

Pings a host once. Its result is the **Alive Text** if the host replied, or the **Fail Text** if it did not. If the ping could not be run, the result is `Error`. Use **Store Action Result** to save the result to a variable.

## Connection Ping (optional)

The connection can also continuously ping a single host of its own, reporting it as the connection status and in variables. This is off by default, as the feedbacks above are more flexible. Turn on **Enable Connection Ping** in the connection config to use it.

- **Host/IP Address**: the host to ping
- **Ping Timeout**: how long to wait for a reply, in seconds
- **Retry Rate**: how long to wait after each ping before sending the next, in milliseconds
- **Enable Verbose Logging**: log the full output of each ping

When the connection ping is enabled, these are also available:

### Actions

- **Start Ping Interval**: start pinging the host. It starts automatically when the connection starts, so this is only needed after **Stop Ping Interval**
- **Stop Ping Interval**: stop pinging the host. The variables keep their last values

### Feedbacks

- **Show Host Alive State On Button**: active while the host is alive. Use **Invert** to style the button when it is not alive

### Variables

| Variable                    | Description                                                        |
| --------------------------- | ------------------------------------------------------------------ |
| `$(ping:host)`              | The host being pinged                                              |
| `$(ping:alive)`             | `True` or `False`                                                  |
| `$(ping:response_time_min)` | The round trip time in milliseconds. Empty when there was no reply |
| `$(ping:response_time_max)` | The round trip time in milliseconds. Empty when there was no reply |
| `$(ping:response_time_avg)` | The round trip time in milliseconds. Empty when there was no reply |
| `$(ping:packet_loss)`       | Packet loss as a percentage                                        |
| `$(ping:last_ping)`         | When the last result was received, as an ISO timestamp             |

Replace `ping` with the label of your connection.

## Upgrading from older versions

Existing buttons and connections are upgraded automatically, but a few things work differently:

- Existing connections with a host configured have the connection ping enabled, so they keep working as before.
- The old **Send Custom Ping** action is now **Ping a Host (Legacy)**. Instead of choosing a custom variable on the action, its result is saved with **Store Action Result**. Existing actions are moved over to this automatically.
- The **Show Host Alive State On Button** feedback no longer has an Alive/Not Alive option. Feedbacks which were set to Not Alive now use **Invert** instead.
- The response time variables are now numbers, and are empty rather than `unknown` when there was no reply.
- A **Retry Rate** of 0 used to mean "ping once". This is no longer supported, and falls back to the default of 60 seconds.
