function getUnitSpecs(model, type = '') {
    const m = (model || '').toLowerCase();
    const t = (type || '').toLowerCase();
    let seats = '5 Kursi';
    let fuel = 'Bensin';
    let engine = '1.5L';
    let transmisi = 'CVT / MT';
    let penggerak = 'FWD (Depan)';
    let fitur = 'Head Unit Display, Rear Camera';

    // Seats Configurations
    if (m.match(/avanza|veloz|rush|sienta|innova|reborn|zenix|fortuner|calya|alphard|vellfire|voxy|land cruiser/)) {
        seats = '7 Kursi';
    } else if (m.match(/hiace premio/)) {
        seats = '10 Kursi';
    } else if (m.match(/hiace/)) {
        seats = '15 Kursi';
    } else if (m.match(/dyna|rangga|single cabin/)) {
        seats = '2 Kursi';
    } else if (m.match(/gr 86|gr yaris/)) {
        seats = '4 Kursi';
    }

    // Fuel Configurations
    if (m.match(/fortuner|innova reborn|hilux|hiace|dyna|land cruiser/)) {
        fuel = 'Diesel / Bensin';
    }
    if (m.match(/hybrid|hev/)) fuel = 'Hybrid';
    if (m.match(/bz4x/)) fuel = 'Listrik (EV)';
    if (t.match(/ev/)) fuel = 'Listrik (EV)';

    // Engine Configurations
    if (m.match(/calya/)) engine = '1.2L (1,197 cc 4 Silinder Dual VVT-i)';
    else if (m.match(/veloz/) && t.match(/hybrid|hev/)) engine = '1.5L 2NR-VEX 4-Silinder Hybrid EV';
    else if (m.match(/veloz/)) engine = '1.5L (1,496 cc 4 Silinder Dual VVT-i)';
    else if (m.match(/avanza/)) {
        if (t.match(/1\.3/)) engine = '1.3L (1,329 cc 4 Silinder Dual VVT-i)';
        else engine = '1.5L (1,496 cc 4 Silinder Dual VVT-i)';
    }
    else if (m.match(/agya|raize 1.2/)) engine = '1.2L (1,198 cc 3 Silinder Dual VVT-i)';
    else if (m.match(/raize|raize 1.0/)) engine = '1.0L Turbo';
    else if (m.match(/gr yaris|gr corolla/)) engine = '1.6L Turbo 3-Silinder';
    else if (m.match(/corolla cross|corolla altis|c-hr/)) {
        if (t.match(/hybrid|hev/)) engine = '1.8L Hybrid Synergy Drive';
        else engine = '1.8L 4-Silinder Dual VVT-i';
    }
    else if (m.match(/yaris cross/)) {
        if (t.match(/hybrid|hev/)) engine = '1.5L 2NR-VEX Hybrid EV';
        else engine = '1.5L 2NR-VE Bensin';
    }
    else if (m.match(/camry|alphard|vellfire/)) {
        if (t.match(/hybrid|hev/)) engine = '2.5L Hybrid Synergy Drive';
        else engine = '2.5L 4-Silinder Dual VVT-i';
    }
    else if (m.match(/gr 86/)) engine = '2.4L Boxer 4-Silinder';
    else if (m.match(/innova reborn|reborn/)) {
        if (t.match(/2\.4/)) engine = '2.4L (2GD-FTV) Turbo Diesel';
        else engine = '2.0L (1TR-FE) Bensin / 2.4L Diesel';
    }
    else if (m.match(/fortuner|hilux/)) {
        if (t.match(/2\.8/)) engine = '2.8L (1GD-FTV) Turbo Diesel';
        else if (t.match(/2\.4/)) engine = '2.4L (2GD-FTV) Turbo Diesel';
        else engine = '2.4L / 2.8L Turbo Diesel';
    }
    else if (m.match(/land cruiser/)) engine = '3.3L Twin-Turbo Diesel (V6)';
    else if (m.match(/zenix|voxy/)) {
        if (t.match(/hybrid|hv/)) engine = '2.0L (M20A-FXS) Hybrid EV';
        else engine = '2.0L (M20A-FKS) Bensin';
    }
    else if (m.match(/rangga/)) engine = '2.0L Bensin / 2.4L Turbo Diesel';
    else if (m.match(/bz4x/)) engine = '71.4 kWh (Baterai)';
    else if (m.match(/vios|yaris/)) engine = '1.5L (2NR-VE) 4 Silinder';
    else if (m.match(/rush/)) engine = '1.5L (2NR-VE) 4 Silinder';
    
    // Transmisi Configurations
    if (m.match(/bz4x|hybrid|hev/) || t.match(/hybrid|hev|hv/)) transmisi = 'e-CVT / EV';
    else if (t.match(/mt|m\/t/)) transmisi = 'Manual (MT)';
    else if (t.match(/at|a\/t|cvt/)) transmisi = 'Otomatis (AT/CVT)';
    else if (m.match(/calya/)) transmisi = '4-Speed AT / 5-Speed MT';
    else if (m.match(/fortuner|innova reborn|rush|alphard|vellfire|land cruiser/)) transmisi = 'Otomatis (AT)';
    else if (m.match(/gr yaris|gr corolla/)) transmisi = '6-Speed MT';
    else if (m.match(/dyna|hiace|rangga|single cabin/)) transmisi = 'Manual (MT)';

    // Penggerak Configurations
    if (m.match(/rush|innova reborn|fortuner|hiace|dyna|rangga|gr 86/)) penggerak = 'RWD (Belakang)';
    else if (m.match(/land cruiser|hilux double|hilux single/)) penggerak = '4x4 / AWD / RWD';
    else if (m.match(/gr yaris|gr corolla/)) penggerak = 'GR-FOUR (AWD)';
    else if (m.match(/bz4x/)) penggerak = 'FWD (Depan)';

    // Fitur Dynamic based on Type
    if (m.match(/alphard|vellfire/)) {
        fitur = 'TSS 3.0, Panoramic View Monitor, Power Sliding Door';
        if (t.match(/vip|executive/)) fitur += ', Executive Lounge Captain Seat, 14" Head Unit, Power Long Slide';
        else fitur += ', Captain Seat w/ Ottoman, 14" Head Unit';
    } else if (m.match(/voxy/)) {
        fitur = 'TSS 3.0, Dual Sliding Door w/ Kick Sensor, Panoramic View Monitor, Roof Monitor';
    } else if (m.match(/bz4x/)) {
        fitur = 'TSS 3.0, Panoramic Sunroof, Advanced Park, 12.3" Head Unit, T Intouch';
    } else if (m.match(/camry/)) {
        fitur = 'TSS, 9" Head Unit, Premium Black Interior';
        if (t.match(/hybrid|hev/)) fitur += ', JBL Audio, EV Mode, Moonroof';
    } else if (m.match(/corolla cross/)) {
        fitur = 'TSS, Panoramic View Monitor, Power Back Door';
        if (t.match(/hybrid|hev/)) fitur += ', Panoramic Sunroof, EV Mode';
    } else if (m.match(/corolla altis/)) {
        fitur = 'TSS, 9" Head Unit, Blind Spot Monitor';
        if (t.match(/hybrid|hev/)) fitur += ', EV Mode, HUD (Head-Up Display)';
    } else if (m.match(/yaris cross/)) {
        fitur = 'Electric Parking Brake, 6 Airbags, Digital AC, Blind Spot Monitor';
        if (t.match(/s /) || t === 's') {
            if (t.match(/gr/)) fitur += ', GR Aerokit';
            if (t.match(/hv|hybrid|hev/)) fitur += ', TSS, Panoramic Glass Roof w/ Power Sunshade, EV Mode, Power Back Door';
            else fitur += ', TSS, Power Back Door';
        }
    } else if (m.match(/zenix/)) {
        fitur = 'Electric Parking Brake + Brake Hold, Digital AC, T Intouch';
        if (t.match(/q /) || t.match(/^q/)) {
            fitur += ', TSS 3.0, Panoramic Retractable Roof, Captain Seat w/ Ottoman, Power Back Door, 10" Head Unit, RSE';
        } else if (t.match(/v /) || t.match(/^v/)) {
            if (t.match(/hv|hybrid/)) fitur += ', Panoramic Retractable Roof, 10" Head Unit, RSE (Rear Seat Entertainment)';
            else fitur += ', 10" Head Unit, RSE (Rear Seat Entertainment)';
        } else {
            fitur += ', 9" Head Unit, Dual Airbags';
        }
    } else if (m.match(/avanza/)) {
        fitur = 'Push Start Button, Dual Airbags, VSC, HSA, ABS+EBD';
        if (t.match(/1\.5|g /) || t === 'g') fitur += ', 9" Head Unit, 16" Alloy Wheel, Tilt & Telescopic Steering';
        else if (t.match(/1\.3|e /) || t === 'e') fitur += ', 8" Head Unit, 15" Alloy Wheel';
        if (t.match(/tss/)) fitur = '6 Airbags, Toyota Safety Sense, T Intouch, RCTA, BSM, 9" Head Unit, 16" Alloy Wheel';
    } else if (m.match(/innova reborn|reborn/)) {
        fitur = 'Dual SRS Airbags + Knee Airbag, VSC, HSA, ABS+EBD';
        if (t.match(/v /) || t === 'v') fitur += ', Premium 9" Head Unit, Rear Seat Entertainment, Premium Black Interior';
        else fitur += ', 8" Head Unit, Premium Black Interior';
    } else if (m.match(/veloz/)) {
        if (t.match(/hybrid|hev/)) {
            let list = ['Fuel Efficient 28.9 km/l', 'EV Mode'];
            if (t.match(/q/)) list.push('New Integrated 10" Head Unit');
            if (t.match(/modellista/)) list.push('New Bold Leisure Soft Pad Door Armrest');
            list.push('New Sophisticated Black Seat Material');
            fitur = list.join(',');
        } else {
            fitur = '6 Airbags, T Intouch, Electric Parking Brake, 9" Head Unit';
            if (t.match(/tss/)) fitur += ', TSS (Toyota Safety Sense)';
            if (t.match(/gr /)) fitur += ', GR Sport Aerokit';
        }
    } else if (m.match(/raize/)) {
        fitur = '8" Head Unit, VSC, HSA, Dual Airbags';
        if (t.match(/1\.0|turbo/)) fitur = '9" Head Unit, 1.0L Turbo Engine';
        if (t.match(/gr /)) fitur += ', GR Aerokit, Paddle Shift';
        if (t.match(/tss/)) fitur += ', TSS (Toyota Safety Sense)';
    } else if (m.match(/rush/)) {
        fitur = '7" Head Unit, 6 Airbags, Push Start Button';
        if (t.match(/gr /)) fitur += ', GR Sport Aerokit, 8" Head Unit, Auto AC, Smart Entry';
    } else if (m.match(/fortuner/)) {
        fitur = 'Bi-Beam LED, 6 Airbags, Drive Mode';
        if (t.match(/vrz/)) fitur += ', Power Back Door, Rear Seat Entertainment';
        if (t.match(/gr /)) fitur += ', GR Aerokit, Panoramic View Monitor, Wireless Charger';
        if (t.match(/2\.8/)) fitur += ', TSS (Toyota Safety Sense)';
    } else if (m.match(/hilux double cabin/)) {
        fitur = '4x4 Shift-on-the-fly, Rear Differential Lock';
        if (t.match(/v |gr /)) fitur += ', 8" Head Unit, Bi-Beam LED, 6 Airbags';
        if (t.match(/gr /)) fitur += ', GR Aerokit, TSS, Paddle Shift, 360 Camera';
    } else if (m.match(/calya/)) {
        fitur = 'Dual SRS Airbags, ABS+EBD, ISOFIX, Rear Parking Sensor';
        if (t.match(/g /) || t === 'g') fitur += ', New Smoked Headlamp, New Bolder Interior, Retractable Mirror';
        else if (t.match(/e /) || t === 'e') fitur += ', New Front Grille Design';
    } else if (m.match(/agya/)) {
        fitur = 'Dual Airbags, ABS+EBD, Rear Camera, 8" Head Unit';
        if (t.match(/gr /)) fitur += ', GR Aerokit, Sporty Interior, Wireless Charger, Sport-Tuned Suspension';
    } else if (m.match(/land cruiser/)) {
        fitur = 'TSS, Crawl Control, Kinetic Dynamic Suspension, T Intouch, 12.3" Head Unit';
        if (t.match(/gr /)) fitur += ', GR Sport Tuning, Torsen LSD, AVS';
    } else if (m.match(/gr 86|gr yaris|gr corolla/)) {
        fitur = 'GR Sport Tuning, Track Mode, Sport Seats, Torsen LSD';
        if (m.match(/gr yaris|gr corolla/)) fitur += ', GR-FOUR AWD System, Turbocharger';
    } else if (m.match(/vios|yaris/)) {
        fitur = 'Dual Airbags, 8" Head Unit, VSC, HSA';
        if (t.match(/g /)) fitur += ', 9" Head Unit';
        if (t.match(/tss/)) fitur += ', TSS (Toyota Safety Sense)';
        if (t.match(/gr /)) fitur += ', GR Aerokit, Paddle Shift';
    } else if (m.match(/hiace|dyna|rangga|single cabin/)) {
        fitur = 'Commercial Grade Heavy Duty Suspension, ABS+BA';
        if (m.match(/hiace/)) fitur += ', Dual Airbags, Spacious Cabin';
    }

    return { seats, fuel, engine, transmisi, penggerak, fitur };
}

function getUnitImage(model) {
    if (!model) return 'fallback';
    const m = model.toLowerCase();
    if (m.includes('zenix')) return 'zenix.webp';
    if (m.includes('reborn')) return 'innova-reborn.webp';
    if (m.includes('yaris cross')) return 'yaris-cross.webp';
    if (m.includes('cross') || m.includes('corolla cross')) return 'cross.webp';
    if (m.includes('altis') || m.includes('corolla altis')) return 'altis.webp';
    if (m.includes('camry')) return 'camry.webp';
    if (m.includes('vios')) return 'vios.webp';
    if (m.includes('bz4x')) return 'bz4x.webp';
    if (m.includes('alphard')) return 'alphard.webp';
    if (m.includes('vellfire')) return 'vellfire.webp';
    if (m.includes('voxy')) return 'voxy.webp';
    if (m.includes('avanza')) return 'avanza.webp';
    if (m.includes('veloz')) return 'veloz.webp';
    if (m.includes('calya')) return 'calya.webp';
    if (m.includes('agya')) return 'agya.webp';
    if (m.includes('raize')) return 'raize.webp';
    if (m.includes('rush')) return 'rush.webp';
    if (m.includes('fortuner')) return 'fortuner.webp';
    if (m.includes('land cruiser')) return 'land-cruiser.webp';
    if (m.includes('hilux double')) return 'double-cabin.webp';
    if (m.includes('hilux single')) return 'single-cabin.webp';
    if (m.includes('hiace premio')) return 'hi-ace-premio.webp';
    if (m.includes('hiace')) return 'hi-ace-comm.webp';
    if (m.includes('dyna')) return 'dyna.webp';
    if (m.includes('rangga')) return 'rangga.webp';
    if (m.includes('gr 86')) return 'gr-86.webp';
    if (m.includes('gr yaris')) return 'gr-yaris.webp';
    if (m.includes('gr corolla')) return 'gr-corolla.webp';
    
    return m.replace(/\s+/g, '-') + '.webp';
}

