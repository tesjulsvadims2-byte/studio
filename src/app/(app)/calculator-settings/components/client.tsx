'use client';

import { useState, useEffect } from 'react';
import { collection, doc, getDoc, setDoc } from 'firebase/firestore';
import { getStorage, ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { db, app } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Image from 'next/image';

const storage = getStorage(app);

const constructionTypesData = [{ id: 'logi', name: 'Logs' }, { id: 'durvis', name: 'Ārdurvis' }, { id: 'bidamas', name: 'Bīdāmās durvis' }];
const divisionTypesData = [{ id: '1' }, { id: '2' }, { id: '3' }, { id: '4' }, { id: '5' }, { id: '6' }, { id: '7' }];
const openingTypesData = [ { id: 'neatverams', name: 'Neatverams' }, { id: 'atverams', name: 'Atverams' }, { id: 'verams', name: 'Verams no augšas' }, { id: 'atverams-verams', name: 'Atverams / Verams' }, { id: 'neatverams_neatverams', name: 'Augšā Fiksēts / Apakšā Fiksēts' }, { id: 'neatverams_atverams-verams', name: 'Augšā Fiksēts / Apakšā Atv./Verams' }, { id: 'verams_neatverams', name: 'Augšā Verams / Apakšā Fiksēts' }, { id: 'verams_atverams-verams', name: 'Augšā Verams / Apakšā Atv./Verams' }, { id: 'atverams-verams_neatverams', name: 'Augšā Atv./Verams / Apakšā Fiksēts' }, { id: 'atverams-verams_atverams-verams', name: 'Augšā Atv./Verams / Apakšā Atv./Verams' }, ];

export const CalculatorSettingsClient = () => {
  const { toast } = useToast();
  const [constructionTypes, setConstructionTypes] = useState(constructionTypesData);
  const [divisionTypes, setDivisionTypes] = useState(divisionTypesData);
  const [openingTypes, setOpeningTypes] = useState(openingTypesData);

  useEffect(() => {
    const fetchSettings = async () => {
      const docRef = doc(db, 'calculator-settings', 'main');
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        setConstructionTypes(data.constructionTypes || constructionTypesData);
        setDivisionTypes(data.divisionTypes || divisionTypesData);
        setOpeningTypes(data.openingTypes || openingTypesData);
      }
    };
    fetchSettings();
  }, []);

  const handleImageUpload = async (category, id, file) => {
    if (!file) return;

    const storageRef = ref(storage, `calculator-images/${category}/${id}/${file.name}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        // Progress tracking can be implemented here if needed
      },
      (error) => {
        console.error('Upload failed:', error);
        toast({ variant: 'destructive', title: 'Upload failed', description: error.message });
      },
      () => {
        getDownloadURL(uploadTask.snapshot.ref).then(async (downloadURL) => {
          let updatedItems;
          if (category === 'construction') {
            updatedItems = constructionTypes.map((item) => (item.id === id ? { ...item, imageUrl: downloadURL } : item));
            setConstructionTypes(updatedItems);
          } else if (category === 'division') {
            updatedItems = divisionTypes.map((item) => (item.id === id ? { ...item, imageUrl: downloadURL } : item));
            setDivisionTypes(updatedItems);
          } else if (category === 'opening') {
            updatedItems = openingTypes.map((item) => (item.id === id ? { ...item, imageUrl: downloadURL } : item));
            setOpeningTypes(updatedItems);
          }

          const docRef = doc(db, 'calculator-settings', 'main');
          await setDoc(docRef, { constructionTypes, divisionTypes, openingTypes }, { merge: true });

          toast({ title: 'Image uploaded!', description: 'The new image has been saved.' });
        });
      }
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Construction Types</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-3 gap-4">
          {constructionTypes.map((item) => (
            <div key={item.id} className="border p-4 rounded-md">
              <Label>{item.name}</Label>
              <Input type="file" onChange={(e) => handleImageUpload('construction', item.id, e.target.files[0])} className="mt-2" />
              {item.imageUrl && <Image src={item.imageUrl} alt={item.name} width={100} height={100} className="mt-2 object-contain" />}
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Division Types</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-3 gap-4">
          {divisionTypes.map((item) => (
            <div key={item.id} className="border p-4 rounded-md">
              <Label>Type {item.id}</Label>
              <Input type="file" onChange={(e) => handleImageUpload('division', item.id, e.target.files[0])} className="mt-2" />
              {item.imageUrl && <Image src={item.imageUrl} alt={`Type ${item.id}`} width={100} height={100} className="mt-2 object-contain" />}
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Opening Types</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-3 gap-4">
          {openingTypes.map((item) => (
            <div key={item.id} className="border p-4 rounded-md">
              <Label>{item.name}</Label>
              <Input type="file" onChange={(e) => handleImageUpload('opening', item.id, e.target.files[0])} className="mt-2" />
              {item.imageUrl && <Image src={item.imageUrl} alt={item.name} width={100} height={100} className="mt-2 object-contain" />}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};
