# Adds (or removes, with -Usun) a normal Windows printer called "Drukus".
# It uses the built-in "Microsoft Print To PDF" driver and always writes to one
# file, which the Kocia Drukarnia app picks up. Nothing else is changed.
# Exit codes: 0 done, 1 other error, 2 driver missing, 3 name taken.
param([Parameter(Mandatory=$true)][string]$Plik, [switch]$Usun)
$ErrorActionPreference = 'Stop'
$nazwa = 'Drukus'
$sterownik = 'Microsoft Print To PDF'
try {
    $jest = Get-Printer -Name $nazwa -ErrorAction SilentlyContinue
    if ($jest -and $jest.DriverName -ne $sterownik) { exit 3 }
    if (-not $Usun -and -not (Get-PrinterDriver -Name $sterownik -ErrorAction SilentlyContinue)) { exit 2 }
    if ($jest) { Remove-Printer -Name $nazwa }
    $port = Get-PrinterPort -Name $Plik -ErrorAction SilentlyContinue
    if ($Usun) {
        if ($port) { Remove-PrinterPort -Name $Plik }
    } else {
        if (-not $port) { Add-PrinterPort -Name $Plik }
        Add-Printer -Name $nazwa -DriverName $sterownik -PortName $Plik
    }
    exit 0
} catch {
    exit 1
}
